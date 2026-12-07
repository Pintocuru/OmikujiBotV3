// src/console/control/UsersConsole/scripts/usersConsole.ts
// LiveConsole のユーザー操作画面で使う、並び替え・絞り込み・集計 (純粋関数)
import { TeamCountType, TeamFilter, TeamTotal, UserSortKey, UserSortDirection } from '@/console/types'
import { TEAM_COLOR_ORDER, TeamScoresType, UserListItemType } from '@/types/api'
import { DaisyUIColorType } from '@/types/core'
import type { DeclareWinnerRequestType, WinnerType } from '@/types/api'

/** 得点の入力欄の文字を、得点にする。数にできない (空欄・文字・無限大) ときは null */
export function parseScoreInput(value: string): number | null {
  return value.trim() !== '' && Number.isFinite(Number(value)) ? Number(value) : null
}

/** 得点の入力値 (目標値) と現在値の差分。addScore で送る値 (0 のときは送らない)。有限でないときは 0 */
export function scoreDelta(current: number, target: number): number {
  const delta = target - current
  return Number.isFinite(delta) ? delta : 0
}

const byName = (a: UserListItemType, b: UserListItemType) => a.userName.localeCompare(b.userName, 'ja')

/**
 * 並び替え (元の配列は変えない)
 * - ピン留めしたユーザーは、どの並びでも先頭 (ピン留めの中は、選んだ並び順)
 * - チームなしは、昇順・降順どちらでも最後
 */
export function sortUsers(
  users: UserListItemType[],
  key: UserSortKey,
  direction: UserSortDirection = key === 'score' ? 'desc' : 'asc'
): UserListItemType[] {
  const factor = direction === 'asc' ? 1 : -1
  const compare = (a: UserListItemType, b: UserListItemType): number => {
    switch (key) {
      case 'team':
        if (a.team === null || b.team === null) return a.team === b.team ? byName(a, b) : a.team === null ? 1 : -1
        return (TEAM_COLOR_ORDER.indexOf(a.team) - TEAM_COLOR_ORDER.indexOf(b.team)) * factor || byName(a, b)
      case 'score':
        return (a.score - b.score) * factor || byName(a, b)
      case 'name':
        return byName(a, b) * factor
    }
  }
  return [...users].sort((a, b) => Number(b.pinned) - Number(a.pinned) || compare(a, b))
}

/** 名前 (または userId) の部分一致と、チームで絞り込む */
export function filterUsers(
  users: UserListItemType[],
  options: { query: string; team: TeamFilter }
): UserListItemType[] {
  const query = options.query.trim().toLowerCase()
  return users.filter((user) => {
    if (options.team !== 'all' && user.team !== options.team) return false
    return query === '' || user.userName.toLowerCase().includes(query) || user.userId.toLowerCase().includes(query)
  })
}

/** 使うチーム (チーム色の先頭から count 色)。0 (チーム区分なし) のときは空 */
export function pickTeams(count: TeamCountType): DaisyUIColorType[] {
  return TEAM_COLOR_ORDER.slice(0, count)
}

/**
 * チームごとの合計得点
 * 合計 = メンバーの得点の合計 + チーム自体の得点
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
  return [...map.values()].sort((a, b) => TEAM_COLOR_ORDER.indexOf(a.team) - TEAM_COLOR_ORDER.indexOf(b.team))
}

/** update-user-stats は 1回で最大200ユーザー。それを超える分を分ける */
export function chunkUpdates<T>(updates: T[], size = 200): T[][] {
  const chunks: T[][] = []
  for (let i = 0; i < updates.length; i += size) chunks.push(updates.slice(i, i + size))
  return chunks
}

/** チーム色の見た目。Tailwind がクラス名を見つけられるよう、文字列のまま書いておく */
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

/**
 * 優勝宣言のトグル判定 (純粋関数。コンソールのテストからも使う)
 * - 現在の優勝と同じチーム / ユーザーなら、解除 (その項目の null) を送る
 * - 違うなら、そのまま宣言する (サーバーが切り替えを行う)
 */
export function teamWinnerRequest(winner: WinnerType | null, team: DaisyUIColorType): DeclareWinnerRequestType {
  return winner?.team === team ? { team: null } : { team }
}

export function userWinnerRequest(winner: WinnerType | null, userId: string): DeclareWinnerRequestType {
  return winner?.userId === userId ? { userId: null } : { userId }
}

/** 現在の優勝チームか (ボタンの押された状態と行の強調に使う) */
export function isWinnerTeam(winner: WinnerType | null, team: DaisyUIColorType): boolean {
  return winner?.team === team
}

/** 現在の優勝ユーザーか (ボタンの押された状態と行の強調に使う) */
export function isWinnerUser(winner: WinnerType | null, userId: string): boolean {
  return winner?.userId === userId
}
