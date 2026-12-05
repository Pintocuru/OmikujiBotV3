// src/console/control/UsersConsole/scripts/userReset.ts
import type { TeamScoresType, UserListItemType, UserStatsResetTargetType } from '@/types/api'

export interface UserResetState {
  users: UserListItemType[]
  teamScores: TeamScoresType
}

/**
 * リセットの結果を、画面の表示用に先に反映する
 * サーバー側 (server/core/utils/resetUserStatsControl.ts と userStatsHandler.ts の resetUserStats) と同じ項目を初期化する。
 * サーバーの対象を変えたら、ここも変える。入力は書き換えず、新しい配列・オブジェクトを返す
 */
export function applyUserStatsReset(
  state: UserResetState,
  targets: readonly UserStatsResetTargetType[]
): UserResetState {
  const targetSet = new Set(targets)
  const users = state.users.map((user) => ({
    ...user,
    ...(targetSet.has('score') ? { score: 0 } : {}),
    ...(targetSet.has('team') ? { team: null } : {}),
    ...(targetSet.has('tags') ? { tags: {} } : {}),
    ...(targetSet.has('title') ? { title: '' } : {}),
    ...(targetSet.has('badges') ? { badges: [] } : {}),
  }))

  return {
    users,
    teamScores: targetSet.has('teamScore') ? {} : state.teamScores,
  }
}
