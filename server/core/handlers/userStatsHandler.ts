// server/core/handlers/userStatsHandler.ts
// ブラウザから操作したユーザー統計 (score / team / tags / badges / order) を保持する。
// Generator (OBS) は load-user-stats を since 付きでポーリングして、差分を取り込む。
import { z } from 'zod'
import { ApiResult } from '@server/types'
import { loadFile, saveFile, moveFile } from '@server/core/services/fileSystemService'
import { ok, badRequest, guard } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { withLock } from '@server/core/utils/mutex'
import { FILE_NAME } from '@server/core/constants'
import { randomUUID } from 'node:crypto'
import { getCommentUsers, resetCommentUsers, seedCommentUsers } from '@server/core/services/userListService'
import { getStreamActivity } from '@server/core/services/streamActivityService'
import { buildUserList } from '@server/core/utils/userList'
import { isSafeRecordKey, parseSince } from '@server/core/utils/validation'
import { mergeUserStatsBadges, removeUserStatsBadges } from '@server/core/utils/mergeUserStatsBadges'
import { resetUserStatsControl } from '@server/core/utils/resetUserStatsControl'
import * as scoreRecordService from '@server/core/services/scoreRecordService'
import { getTeamSettings } from '@server/core/services/teamSettingsService'
import { buildRecordTeamNames, buildRecordTeamScores, buildRecordUsers } from '@server/core/utils/scoreRecordSnapshot'
import {
  AddManualUserRequestSchema,
  RemoveManualUserRequestSchema,
  SeedMockUsersRequestSchema,
  TeamScoresSchema,
  TeamScoresType,
  TeamScoresUpdateRequestSchema,
  UserStatsControlSchema,
  UserStatsControlType,
  UserStatsUpdateRequestSchema,
  UserStatsResetRequestSchema,
  SaveScoreRecordRequestSchema,
} from '@/types/api'

const LOCK_KEY = 'user-stats'

/**
 * 保存ファイル (server/data/userStats.json) の形
 * - revision: 変更のたびに +1 される通し番号
 * - baseRevision: 最後にリセットされたときの revision。これより古い since は差分で渡せない
 * - teamScores: チーム自体の得点 (ユーザーに依らない)。古いファイルにはないので、なければ空
 */
const UserStatsFileSchema = z.object({
  revision: z.number(),
  baseRevision: z.number(),
  users: z.record(z.string(), UserStatsControlSchema),
  teamScores: TeamScoresSchema.default({}),
})

interface StoreState {
  revision: number
  baseRevision: number
  users: Map<string, UserStatsControlType> // userId をキーに使うので、プロトタイプの影響を受けない Map で持つ
  teamScores: TeamScoresType
}

let cache: StoreState | null = null

async function getState(): Promise<StoreState> {
  if (cache) return cache

  try {
    const file = UserStatsFileSchema.parse(await loadFile('data', FILE_NAME.userStats))
    cache = {
      revision: file.revision,
      baseRevision: file.baseRevision,
      users: new Map(Object.entries(file.users)),
      teamScores: file.teamScores,
    }
  } catch (error: any) {
    if (error?.code !== 'ENOENT') await backupUnreadableFile(error)
    cache = { revision: 0, baseRevision: 0, users: new Map(), teamScores: {} }
  }
  return cache
}

/**
 * 読めないファイルは、次の保存で上書きされて消えないよう、別名に退避してから空で始める
 * (配信中に止まらないことを優先する。退避できなかったときも、続行はする)
 */
async function backupUnreadableFile(cause: unknown): Promise<void> {
  const backupName = FILE_NAME.userStats.replace(/\.json$/, `.corrupt-${Date.now()}.json`)
  console.error(`User stats file is unreadable, backing up to ${backupName} and starting empty:`, cause)
  try {
    await moveFile('data', FILE_NAME.userStats, backupName)
  } catch (error) {
    console.error('Failed to back up unreadable user stats file:', error)
  }
}

/**
 * 保存に成功したら cache を差し替える (保存に失敗したときに、メモリだけ進まないようにする)
 */
async function commit(next: StoreState): Promise<void> {
  const file = {
    revision: next.revision,
    baseRevision: next.baseRevision,
    users: Object.fromEntries(next.users),
    teamScores: next.teamScores,
  }
  await saveFile('data', FILE_NAME.userStats, JSON.stringify(file))
  cache = next
}

/**
 * 操作結果を取得
 * since 以降に変更されたユーザーだけを返す。since 未指定・リセット前の値・サーバより先の値のときは全件 (isFull)
 */
export async function loadUserStats(since?: string): Promise<ApiResult> {
  const parsedSince = parseSince(since)
  if (!parsedSince.ok) return badRequest('since must be a non-negative integer')
  const sinceRevision = parsedSince.value

  return withLock(LOCK_KEY, () =>
    guard('Load user stats', 'Failed to load user stats', async () => {
      const state = await getState()
      const isFull = sinceRevision === undefined || sinceRevision < state.baseRevision || sinceRevision > state.revision

      const entries = [...state.users].filter(([, control]) => isFull || control.rev > sinceRevision!)
      return ok({ revision: state.revision, isFull, users: Object.fromEntries(entries) })
    })
  )
}

/**
 * 操作結果を更新 (1リクエスト = 1リビジョン)
 */
export async function updateUserStats(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(UserStatsUpdateRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)
  if (parsed.data.updates.some(({ userId }) => !isSafeRecordKey(userId))) return badRequest('Invalid userId')
  if (parsed.data.updates.some(({ setTag }) => setTag !== undefined && !isSafeRecordKey(setTag.key)))
    return badRequest('Invalid tag key')

  return withLock(LOCK_KEY, () =>
    guard<unknown>('Update user stats', 'Failed to update user stats', async () => {
      const state = await getState()
      const revision = state.revision + 1
      const now = Date.now()
      const users = new Map(state.users)

      // 適用順序: set → setTag → addScore → removeBadges → addBadges (同じ userId の更新は配列の順)
      // setTag は set の後に適用するので、set.tags と同じ更新に入っていても、置き換え後の tags にその key だけを上書きする
      for (const { userId, set, setTag, addScore, removeBadges, addBadges } of parsed.data.updates) {
        const previous = users.get(userId)
        const next: UserStatsControlType = { ...previous, ...set, rev: revision, updatedAt: now }
        // tags は新しいオブジェクトを作って、指定した key だけを置き換える (previous の tags を書き換えない)
        if (setTag) next.tags = { ...next.tags, [setTag.key]: setTag.value }
        if (addScore !== undefined) next.score = (next.score ?? 0) + addScore
        if (removeBadges?.length) next.badges = removeUserStatsBadges(next.badges ?? [], removeBadges)
        if (addBadges?.length) next.badges = mergeUserStatsBadges(next.badges ?? [], addBadges)
        // Infinity は JSON で null になり、次回から読めなくなるため、保存前に弾く
        if (next.score !== undefined && !Number.isFinite(next.score)) return badRequest('score is out of range')
        users.set(userId, next)
      }

      await commit({ ...state, revision, users })
      return ok({ revision, updated: parsed.data.updates.length })
    })
  )
}

/**
 * チーム自体の得点を更新 (1リクエスト = 1リビジョン)。ユーザーの得点とは別に持つ
 * 0 になったチームは持たない。得点が増えすぎて保存できなくなる値は弾く
 */
export async function updateTeamScores(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(TeamScoresUpdateRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock(LOCK_KEY, () =>
    guard<unknown>('Update team scores', 'Failed to update team scores', async () => {
      const state = await getState()
      const revision = state.revision + 1
      const teamScores: TeamScoresType = { ...state.teamScores }

      for (const { team, set, addScore } of parsed.data.updates) {
        let score = set ?? teamScores[team] ?? 0
        if (addScore !== undefined) score += addScore
        if (!Number.isFinite(score)) return badRequest('score is out of range')
        if (score === 0) delete teamScores[team]
        else teamScores[team] = score
      }

      await commit({ ...state, revision, teamScores })
      return ok({ revision, teamScores })
    })
  )
}

/**
 * 操作結果を全件リセット
 * 以後、古い since を持つ受け取り側には、必ず全件 (isFull) が返る
 */
export async function resetUserStats(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(UserStatsResetRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock(LOCK_KEY, () =>
    guard<unknown>('Reset user stats', 'Failed to reset user stats', async () => {
      const state = await getState()
      const revision = state.revision + 1

      if (parsed.data.scope === 'all') {
        await commit({ revision, baseRevision: revision, users: new Map(), teamScores: {} })
        console.info('🧹 Reset all user stats')
        return ok({ revision, scope: parsed.data.scope, updated: state.users.size })
      }

      const now = Date.now()
      const users = new Map(state.users)
      for (const [userId, control] of users) {
        users.set(userId, resetUserStatsControl(control, parsed.data.scope, revision, now))
      }

      // 部分リセットでは baseRevision を進めない。各ユーザーの rev を進めることで通常の差分として全対象を配信する。
      // 得点のリセットでは、チーム自体の得点も 0 に戻す
      const teamScores = parsed.data.scope === 'score' ? {} : state.teamScores
      await commit({ ...state, revision, users, teamScores })
      console.info(`🧹 Reset user stats scope: ${parsed.data.scope}`)
      return ok({ revision, scope: parsed.data.scope, updated: users.size })
    })
  )
}

/**
 * 現在の得点・チーム (チームに所属している、または得点があるユーザー・チーム自体の得点・チーム名) を固定記録として保存し、得点だけをリセットする。
 * UserStats の lock 内で実行し、記録のスナップショットとリセットの間に別操作が割り込まないようにする。
 */
export async function saveScoreRecord(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SaveScoreRecordRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock(LOCK_KEY, () =>
    guard('Save score record', 'Failed to save score record', async () => {
      const state = await getState()
      const list = buildUserList(getCommentUsers(), state.users, getStreamActivity())
      const settings = await getTeamSettings()

      const saved = await scoreRecordService.appendScoreRecord({
        recordedAt: new Date().toISOString(),
        title: parsed.data.title,
        description: parsed.data.description,
        users: buildRecordUsers(list, state.users),
        teamScores: buildRecordTeamScores(state.teamScores),
        teamNames: buildRecordTeamNames(settings.teamNames),
      })

      try {
        const revision = state.revision + 1
        const now = Date.now()
        const resetUsers = new Map<string, UserStatsControlType>()
        for (const [userId, control] of state.users) {
          resetUsers.set(userId, resetUserStatsControl(control, 'score', revision, now))
        }
        await commit({ ...state, revision, users: resetUsers, teamScores: {} })
      } catch (error) {
        try {
          await scoreRecordService.rollbackScoreRecords(saved.previous)
        } catch (rollbackError) {
          console.error('Failed to roll back score record after UserStats reset failure:', rollbackError)
        }
        throw error
      }

      console.info(`📚 Saved score record #${saved.record.number} and reset scores`)
      return ok({ record: saved.record, reset: true })
    })
  )
}

/**
 * ユーザーリストを取得 (LiveConsole 用)
 * コメント由来のユーザー + 手動で追加したユーザー に、操作結果と、この枠でのコメント数・ギフト金額を合わせて返す
 */
export async function loadUsers(): Promise<ApiResult> {
  return withLock(LOCK_KEY, () =>
    guard('Load users', 'Failed to load users', async () => {
      const state = await getState()
      return ok({
        revision: state.revision,
        users: buildUserList(getCommentUsers(), state.users, getStreamActivity()),
        teamScores: state.teamScores,
      })
    })
  )
}

/**
 * 手動でユーザーを追加 (コメントしない ROM 勢など)
 * userId は 'manual:' + 乱数。操作結果として保存するので、generator も load-user-stats で受け取れる
 */
export async function addManualUser(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(AddManualUserRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock(LOCK_KEY, () =>
    guard('Add manual user', 'Failed to add manual user', async () => {
      const state = await getState()
      const revision = state.revision + 1
      const userId = `manual:${randomUUID()}`
      const users = new Map(state.users)
      users.set(userId, { rev: revision, updatedAt: Date.now(), isManual: true, userName: parsed.data.userName })

      await commit({ ...state, revision, users })
      return ok({ userId, revision })
    })
  )
}

/**
 * 手動で追加したユーザーを削除
 * 差分取得 (since) で削除を伝えるため、レコードは消さずに isRemoved を付ける
 */
export async function removeManualUser(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(RemoveManualUserRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock(LOCK_KEY, async () => {
    const state = await getState()
    const previous = state.users.get(parsed.data.userId)
    if (!previous?.isManual) return badRequest('手動で追加したユーザーではありません')

    return guard('Remove manual user', 'Failed to remove manual user', async () => {
      const revision = state.revision + 1
      const users = new Map(state.users)
      users.set(parsed.data.userId, { ...previous, isRemoved: true, rev: revision, updatedAt: Date.now() })

      await commit({ ...state, revision, users })
      return ok({ revision })
    })
  })
}

/**
 * コメント由来のユーザーリストを空にする (手動の操作結果と手動ユーザーは残る)
 */
export async function resetUsers(): Promise<ApiResult> {
  resetCommentUsers()
  console.info('🧹 Reset comment users')
  return ok({ reset: true })
}

/**
 * ダミーのユーザーを、コメント由来のユーザーとして追加 (開発サーバー専用。router で ctx.allowMock を確認している)
 * 「コメントのユーザーを空にする」のあとに、開発サーバーでもユーザーを増やせるようにするためのもの
 */
export async function seedMockUsers(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SeedMockUsersRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  seedCommentUsers(parsed.data.users)
  console.info(`🧪 Seeded mock comment users: ${parsed.data.users.length}`)
  return ok({ added: parsed.data.users.length })
}
