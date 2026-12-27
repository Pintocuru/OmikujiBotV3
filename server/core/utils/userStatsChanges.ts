// server/core/utils/userStatsChanges.ts
// ユーザー統計の変更内容を計算する純粋関数 (入力の state は書き換えず、保存もしない)
import type { StoreState } from '@server/core/services/userStatsStore'
import { mergeUserStatsBadges, removeUserStatsBadges } from '@server/core/utils/mergeUserStatsBadges'
import { resetUserStatsControl } from '@server/core/utils/resetUserStatsControl'
import type {
  TeamScoresType,
  TeamScoresUpdateRequestSchema,
  UserStatsControlType,
  UserStatsResetRequestSchema,
  UserStatsUpdateRequestSchema,
} from '@/types/api'
import type { z } from 'zod'

type Updates = z.infer<typeof UserStatsUpdateRequestSchema>['updates']
type TeamUpdates = z.infer<typeof TeamScoresUpdateRequestSchema>['updates']
type ResetTargets = z.infer<typeof UserStatsResetRequestSchema>['targets']

/**
 * ユーザーの更新を適用する。score が有限でなくなるときは null
 * 適用順序: set → setTag → addScore → removeBadges → addBadges (同じ userId の更新は配列の順)
 * setTag は set の後なので、set.tags と同じ更新に入っていても、置き換え後の tags にその key だけを上書きする
 */
export function applyUserUpdates(
  state: StoreState,
  updates: Updates,
  now: number,
  identities: ReadonlyMap<string, Pick<UserStatsControlType, 'userName' | 'profileImage'>> = new Map()
): StoreState | null {
  const revision = state.revision + 1
  const users = new Map(state.users)

  for (const { userId, set, setTag, addScore, removeBadges, addBadges } of updates) {
    const next: UserStatsControlType = {
      ...users.get(userId),
      ...identities.get(userId),
      ...set,
      rev: revision,
      updatedAt: now,
    }
    if (setTag) next.tags = { ...next.tags, [setTag.key]: setTag.value }
    if (addScore !== undefined) next.score = (next.score ?? 0) + addScore
    if (removeBadges?.length) next.badges = removeUserStatsBadges(next.badges ?? [], removeBadges)
    if (addBadges?.length) next.badges = mergeUserStatsBadges(next.badges ?? [], addBadges)
    // Infinity は JSON で null になり、次回から読めなくなるため、保存前に弾く
    if (next.score !== undefined && !Number.isFinite(next.score)) return null
    users.set(userId, next)
  }

  return { ...state, revision, users }
}

/** チーム自体の得点を適用する。0 になったチームは持たない。有限でなくなるときは null */
export function applyTeamScoreUpdates(state: StoreState, updates: TeamUpdates): StoreState | null {
  const teamScores: TeamScoresType = { ...state.teamScores }

  for (const { team, set, addScore } of updates) {
    let score = set ?? teamScores[team] ?? 0
    if (addScore !== undefined) score += addScore
    if (!Number.isFinite(score)) return null
    if (score === 0) delete teamScores[team]
    else teamScores[team] = score
  }

  return { ...state, revision: state.revision + 1, teamScores }
}

/**
 * 指定項目を全ユーザー分リセットする。baseRevision は進めない (通常の差分として配信する)
 * score か team のリセットでは、優勝状態も解除する。teamScore だけなら、ユーザーには触れない
 */
export function applyReset(state: StoreState, targets: ResetTargets, now: number): StoreState {
  const revision = state.revision + 1
  const users = targets.some((target) => target !== 'teamScore')
    ? new Map([...state.users].map(([id, control]) => [id, resetUserStatsControl(control, targets, revision, now)]))
    : state.users

  return {
    ...state,
    revision,
    users,
    teamScores: targets.includes('teamScore') ? {} : state.teamScores,
    winner: targets.includes('score') || targets.includes('team') ? null : state.winner,
  }
}

/**
 * 優勝宣言を適用する。含まれる項目だけを置き換える (null は解除、両方 null なら優勝状態をなくす)
 * 変化がなければ、同じ state をそのまま返す
 */
export function applyWinner(
  state: StoreState,
  { team, userId }: { team?: NonNullable<StoreState['winner']>['team']; userId?: string | null },
  now: number
): StoreState {
  const nextTeam = team !== undefined ? team : (state.winner?.team ?? null)
  const nextUserId = userId !== undefined ? userId : (state.winner?.userId ?? null)
  const cleared = nextTeam === null && nextUserId === null

  if (cleared ? !state.winner : state.winner?.team === nextTeam && state.winner?.userId === nextUserId) return state

  const winner = cleared ? null : { team: nextTeam, userId: nextUserId, declaredAt: now }
  return { ...state, revision: state.revision + 1, winner }
}
