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

/**
 * 一覧にいるユーザーのうち、「記録してリセット」の対象 (得点がある、またはチーム所属) の人数
 * サーバーの recordTargetCount は一覧にいない分も含む正確な数で、こちらはその下限。
 * サーバーが古くて recordTargetCount を返さないときの代わりとして使う
 */
export function countListedRecordTargets(users: readonly UserListItemType[]): number {
  return users.filter((user) => user.score !== 0 || user.team !== null).length
}

const byName = (a: UserListItemType, b: UserListItemType) => a.userName.localeCompare(b.userName, 'ja')

/** 並び替えの既定の向き。得点・ギフト金額・新着順は、大きい順・新しい順から始める */
export function defaultSortDirection(key: UserSortKey): UserSortDirection {
  return key === 'score' || key === 'gift' || key === 'recent' ? 'desc' : 'asc'
}

/**
 * 並び替え (元の配列は変えない)
 * - ピン留めしたユーザーは、どの並びでも先頭 (ピン留めの中は、選んだ並び順)
 * - 隠したユーザーは、どの並びでも末尾 (隠した中は、選んだ並び順)
 * - チームなしは、昇順・降順どちらでも最後
 * - ピン留め・隠すは画面だけの設定 (localStorage) なので、ID の集合で受け取る
 */
export function sortUsers(
  users: UserListItemType[],
  key: UserSortKey,
  direction: UserSortDirection = defaultSortDirection(key),
  pinnedIds: ReadonlySet<string> = new Set(),
  hiddenIds: ReadonlySet<string> = new Set()
): UserListItemType[] {
  const factor = direction === 'asc' ? 1 : -1
  const compare = (a: UserListItemType, b: UserListItemType): number => {
    switch (key) {
      case 'team':
        if (a.team === null || b.team === null) return a.team === b.team ? byName(a, b) : a.team === null ? 1 : -1
        return (TEAM_COLOR_ORDER.indexOf(a.team) - TEAM_COLOR_ORDER.indexOf(b.team)) * factor || byName(a, b)
      case 'score':
        return (a.score - b.score) * factor || byName(a, b)
      case 'gift':
        return (a.giftPrice - b.giftPrice) * factor || byName(a, b)
      case 'recent':
        return (a.lastCommentAt - b.lastCommentAt) * factor || byName(a, b)
      case 'name':
        return byName(a, b) * factor
    }
  }
  const groupOf = (user: UserListItemType): number =>
    pinnedIds.has(user.userId) ? 0 : hiddenIds.has(user.userId) ? 2 : 1
  return [...users].sort((a, b) => groupOf(a) - groupOf(b) || compare(a, b))
}

/** 相対時刻の区分。文言への変換は画面側 (i18n) が行う */
export type RelativeTime =
  | { kind: 'justNow' }
  | { kind: 'minutes'; value: number }
  | { kind: 'hours'; value: number }
  | { kind: 'days'; value: number }

/**
 * 最終コメント時刻からの経過を、相対表示の区分にする
 * - 1 分未満 (未来の時刻を含む) は「たった今」
 * - 60 分未満は分、24 時間未満は時間、それ以上は日 (いずれも切り捨て)
 */
export function relativeTimeOf(lastCommentAt: number, now: number): RelativeTime {
  const elapsedMinutes = Math.floor((now - lastCommentAt) / 60_000)
  if (elapsedMinutes < 1) return { kind: 'justNow' }
  if (elapsedMinutes < 60) return { kind: 'minutes', value: elapsedMinutes }
  const elapsedHours = Math.floor(elapsedMinutes / 60)
  if (elapsedHours < 24) return { kind: 'hours', value: elapsedHours }
  return { kind: 'days', value: Math.floor(elapsedHours / 24) }
}

/**
 * 名前欄に出すコメント数の表示
 * - 総合数が取れているときは「💬総合(+この枠)」
 * - 総合数が 0 のときは「💬この枠」だけを出す (💬0(+3) のような表示にしない)
 */
export function commentCountLabel(user: Pick<UserListItemType, 'commentCount' | 'streamCommentCount'>): string {
  if (user.commentCount > 0)
    return `💬${user.commentCount}${user.streamCommentCount > 0 ? `(+${user.streamCommentCount})` : ''}`
  return `💬${user.streamCommentCount}`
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
