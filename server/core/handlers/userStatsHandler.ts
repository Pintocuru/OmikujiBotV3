// server/core/handlers/userStatsHandler.ts
// ブラウザから操作したユーザー統計 (score / team / tags / badges / order) を保持する。
// Generator (OBS) は load-user-stats を since 付きでポーリングして、差分を取り込む。
import { ApiResult } from '@server/types'
import { ok, badRequest, guard } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { withLock } from '@server/core/utils/mutex'
import { randomUUID } from 'node:crypto'
import { getCommentUsers, resetCommentUsers, seedCommentUsers } from '@server/core/services/userListService'
import { getStreamActivity } from '@server/core/services/streamActivityService'
import { buildUserList } from '@server/core/utils/userList'
import { isSafeRecordKey, parseSince } from '@server/core/utils/validation'
import * as scoreRecordService from '@server/core/services/scoreRecordService'
import { getTeamSettings } from '@server/core/services/teamSettingsService'
import { buildRecordTeamNames, buildRecordTeamScores, buildRecordUsers } from '@server/core/utils/scoreRecordSnapshot'
import {
  AddManualUserRequestSchema,
  DeclareWinnerRequestSchema,
  RemoveManualUserRequestSchema,
  SeedMockUsersRequestSchema,
  TeamScoresUpdateRequestSchema,
  UserStatsUpdateRequestSchema,
  UserStatsResetRequestSchema,
  SaveScoreRecordRequestSchema,
} from '@/types/api'
import { commit, getState, USER_STATS_LOCK_KEY as LOCK_KEY } from '@server/core/services/userStatsStore'
import { applyReset, applyTeamScoreUpdates, applyUserUpdates, applyWinner } from '@server/core/utils/userStatsChanges'

/**
 * 操作結果を取得
 * since 以降に変更されたユーザーだけを返す。since 未指定・リセット前の値・サーバより先の値のときは全件 (isFull)
 * 優勝状態 (winner) は、差分取得でも常に現在の値を返す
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
      return ok({
        revision: state.revision,
        isFull,
        users: Object.fromEntries(entries),
        winner: state.winner,
        teamScores: state.teamScores,
      })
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
      // 操作時点でコメント由来の名簿にいるユーザーは、表示情報も永続化する。
      // 名簿が後からクリアされても、記録保存時にこの情報を利用できる。
      const identities = new Map(
        getCommentUsers().map(
          (user) => [user.userId, { userName: user.userName, profileImage: user.profileImage }] as const
        )
      )
      const next = applyUserUpdates(state, parsed.data.updates, Date.now(), identities)
      if (!next) return badRequest('score is out of range')

      await commit(next)
      return ok({ revision: next.revision, updated: parsed.data.updates.length })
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
      const next = applyTeamScoreUpdates(state, parsed.data.updates)
      if (!next) return badRequest('score is out of range')

      await commit(next)
      return ok({ revision: next.revision, teamScores: next.teamScores })
    })
  )
}

/**
 * 優勝を宣言する (配信者の手動操作。得点による自動判定はしない)
 * - team / userId のどちらかを受け取り、含まれる項目だけを置き換える (null はその項目の解除)
 * - 両項目 null なら、優勝状態全体を null にする
 * - 同じ宣言の再送では、revision を進めない
 */
export async function declareWinner(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(DeclareWinnerRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)
  const { userId } = parsed.data

  return withLock(LOCK_KEY, () =>
    guard<unknown>('Declare winner', 'Failed to declare winner', async () => {
      const state = await getState()

      // 個人優勝は、コメント由来の名簿または操作結果にいるユーザーだけにできる
      if (userId !== undefined && userId !== null) {
        const exists = getCommentUsers().some((user) => user.userId === userId) || state.users.has(userId)
        if (!exists) return badRequest('Unknown userId')
      }

      const next = applyWinner(state, parsed.data, Date.now())
      // 変化がない (同じ宣言の再送) ときは、保存せず revision も進めない
      if (next !== state) await commit(next)
      return ok({ revision: next.revision, winner: next.winner })
    })
  )
}

/**
 * 操作結果の指定項目を全ユーザー分リセット
 * baseRevision は進めない。各ユーザーの rev を進めることで通常の差分として全対象を配信する
 * 得点 (score) かチーム所属 (team) のリセットでは、優勝状態も解除する
 */
export async function resetUserStats(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(UserStatsResetRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock(LOCK_KEY, () =>
    guard<unknown>('Reset user stats', 'Failed to reset user stats', async () => {
      const state = await getState()
      const { targets } = parsed.data
      const next = applyReset(state, targets, Date.now())

      await commit(next)
      console.info(`🧹 Reset user stats targets: ${targets.join(', ')}`)
      const updated = targets.some((target) => target !== 'teamScore') ? next.users.size : 0
      return ok({ revision: next.revision, targets, updated })
    })
  )
}

/**
 * 現在の得点・チーム (チームに所属している、または得点があるユーザー・チーム自体の得点・チーム名) を固定記録として保存し、得点だけをリセットする。
 * UserStats の lock 内で実行し、記録のスナップショットとリセットの間に別操作が割り込まないようにする。
 * 優勝状態は、結果表示として残す (解除しない)。
 */
export async function saveScoreRecord(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SaveScoreRecordRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock(LOCK_KEY, () =>
    guard<unknown>('Save score record', 'Failed to save score record', async () => {
      const state = await getState()
      const list = buildUserList(getCommentUsers(), state.users, getStreamActivity())
      const settings = await getTeamSettings()

      const recordUsers = buildRecordUsers(list, state.users)
      const recordTeamScores = buildRecordTeamScores(state.teamScores)
      // 記録対象 (得点・チームのあるユーザーとチーム得点) がなければ、空の記録を作らない
      if (recordUsers.length === 0 && Object.keys(recordTeamScores).length === 0) {
        return badRequest('No score or team data to record')
      }

      const saved = await scoreRecordService.appendScoreRecord({
        recordedAt: new Date().toISOString(),
        title: parsed.data.title,
        description: parsed.data.description,
        users: recordUsers,
        teamScores: recordTeamScores,
        teamNames: buildRecordTeamNames(settings.teamNames),
      })

      try {
        // 得点だけをリセットする。チーム得点は空にし、優勝状態は結果表示として残す
        const next = applyReset(state, ['score', 'teamScore'], Date.now())
        await commit({ ...next, winner: state.winner })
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
      const list = buildUserList(getCommentUsers(), state.users, getStreamActivity())
      return ok({
        revision: state.revision,
        users: list,
        teamScores: state.teamScores,
        winner: state.winner,
        recordTargetCount: buildRecordUsers(list, state.users).length,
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
 * 個人優勝 (userId) だけを解除し、チーム優勝 (team) は残す
 */
export async function resetUsers(): Promise<ApiResult> {
  return withLock(LOCK_KEY, () =>
    guard('Reset users', 'Failed to reset users', async () => {
      resetCommentUsers()

      // 優勝ユーザーが名簿から消えるため、個人優勝だけを解除する
      const state = await getState()
      const next = applyWinner(state, { userId: null }, Date.now())
      if (state.winner?.userId != null) await commit(next)

      console.info('🧹 Reset comment users')
      return ok({ reset: true })
    })
  )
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
