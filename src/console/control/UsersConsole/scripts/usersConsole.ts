// src/console/control/UsersConsole/scripts/usersConsole.ts
// LiveConsole のユーザー操作画面で使う、並び替え・絞り込み・集計 (純粋関数)
import { TeamCountType, TeamFilter, TeamTotal, UserSortKey } from '@/console/types'
import { TEAM_COLOR_ORDER, TeamScoresType, UserListItemType, UserStatsUpdateType } from '@/types/api'
import { DaisyUIColorType } from '@/types/core'

/** 各ユーザーの得点ボタン (−/+) で、1回に加減できる点の選択肢 */
export const SCORE_STEPS = [1, 5, 10, 50, 100] as const

const byName = (a: UserListItemType, b: UserListItemType) => a.userName.localeCompare(b.userName, 'ja')

/**
 * 並び替え (元の配列は変えない)
 * - ピン留めしたユーザーは、どの並びでも先頭 (ピン留めの中は、選んだ並び順)
 * - recent: 最後のコメントが新しい順。コメントしていないユーザー (手動追加) は最後
 */
export function sortUsers(users: UserListItemType[], key: UserSortKey): UserListItemType[] {
  const compare = (a: UserListItemType, b: UserListItemType): number => {
    switch (key) {
      case 'recent':
        return b.lastCommentAt - a.lastCommentAt || byName(a, b)
      case 'score':
        return b.score - a.score || byName(a, b)
      case 'name':
        return byName(a, b)
    }
  }
  return [...users].sort((a, b) => Number(b.pinned) - Number(a.pinned) || compare(a, b))
}

/**
 * 名前 (または userId) の部分一致と、チームで絞り込む
 */
export function filterUsers(
  users: UserListItemType[],
  options: { query: string; team: TeamFilter }
): UserListItemType[] {
  const query = options.query.trim().toLowerCase()
  return users.filter((user) => {
    if (options.team === 'none' && user.team !== null) return false
    if (options.team !== 'all' && options.team !== 'none' && user.team !== options.team) return false
    return query === '' || user.userName.toLowerCase().includes(query) || user.userId.toLowerCase().includes(query)
  })
}

/**
 * 使うチーム (チーム色の先頭から count 色)。0 (チーム区分なし) のときは空
 */

export function pickTeams(count: TeamCountType): DaisyUIColorType[] {
  return TEAM_COLOR_ORDER.slice(0, count)
}

/**
 * チームごとの合計得点 (使うチームすべて。合計が高い順)
 * 合計 = メンバーの得点の合計 + チーム自体の得点。メンバーがいないチームも、チーム得点を付けられるよう含める
 * 使っていないチームに割り当て済みのユーザーは、合計に含めない
 */
export function buildTeamTotals(
  users: UserListItemType[],
  teams: readonly DaisyUIColorType[],
  teamScores: TeamScoresType = {}
): TeamTotal[] {
  const map = new Map<DaisyUIColorType, TeamTotal>()
  for (const team of teams) {
    const teamScore = teamScores[team] ?? 0
    map.set(team, { team, memberScore: 0, teamScore, totalScore: teamScore, memberCount: 0 })
  }
  for (const user of users) {
    const total = user.team === null ? undefined : map.get(user.team)
    if (!total) continue
    total.memberScore += user.score
    total.totalScore += user.score
    total.memberCount += 1
  }
  return [...map.values()].sort(
    (a, b) => b.totalScore - a.totalScore || TEAM_COLOR_ORDER.indexOf(a.team) - TEAM_COLOR_ORDER.indexOf(b.team)
  )
}

/**
 * 指定チームの全メンバーに対する得点加算更新を作る (マイナス値は減算)。
 * 対象は呼び出し時点のユーザー一覧に含まれる所属メンバー。
 */
export function buildTeamScoreUpdates(
  users: UserListItemType[],
  team: DaisyUIColorType,
  delta: number
): UserStatsUpdateType[] {
  if (!Number.isFinite(delta) || delta === 0) return []
  return users.filter((user) => user.team === team).map((user) => ({ userId: user.userId, addScore: delta }))
}

/**
 * update-user-stats は 1回で最大200ユーザー。それを超える分を分ける
 */
export function chunkUpdates<T>(updates: T[], size = 200): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < updates.length; i += size) chunks.push(updates.slice(i, i + size))
  return chunks
}

/**
 * チーム色の見た目。Tailwind がクラス名を見つけられるよう、文字列のまま書いておく
 */
export const TEAM_STYLE: Record<DaisyUIColorType, { solid: string }> = {
  primary: { solid: 'bg-primary text-primary-content' },
  secondary: { solid: 'bg-secondary text-secondary-content' },
  accent: { solid: 'bg-accent text-accent-content' },
  neutral: { solid: 'bg-neutral text-neutral-content' },
  info: { solid: 'bg-info text-info-content' },
  success: { solid: 'bg-success text-success-content' },
  warning: { solid: 'bg-warning text-warning-content' },
  error: { solid: 'bg-error text-error-content' },
}
