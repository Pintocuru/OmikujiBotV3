// src/console/control/UsersConsole/scripts/userReset.ts
import type { TeamScoresType, UserListItemType, UserStatsResetScopeType } from '@/types/api'

export interface UserResetState {
  users: UserListItemType[]
  teamScores: TeamScoresType
}

/**
 * リセットの結果を、画面の表示用に先に反映する
 * サーバー側 (server/core/utils/resetUserStatsControl.ts と userStatsHandler.ts の resetUserStats) と同じ範囲を初期化する。
 * サーバーの範囲を変えたら、ここも変える。入力は書き換えず、新しい配列・オブジェクトを返す
 */
export function applyUserStatsReset(state: UserResetState, scope: UserStatsResetScopeType): UserResetState {
  const users = state.users
    .filter((user) => scope !== 'all' || !user.isManual)
    .map((user) => ({
      ...user,
      ...(scope === 'score' || scope === 'all' ? { score: 0 } : {}),
      ...(scope === 'management' || scope === 'all'
        ? { team: null, order: null, pinned: false, tags: [] }
        : {}),
      ...(scope === 'awards' || scope === 'all' ? { title: '', badges: [] } : {}),
    }))

  return {
    users,
    teamScores: scope === 'score' || scope === 'all' ? {} : state.teamScores,
  }
}
