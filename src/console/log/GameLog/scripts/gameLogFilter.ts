// src/console/log/GameLog/scripts/gameLogFilter.ts
// ゲームログの検索と並べ替え (純粋関数)。検索の対象は、ユーザー名と item の文字列
import type { RankingRow } from '@/console/types'
import type { GameStateType } from '@/types/api'
import type { UserStatsRow } from './summarizeState'
import type { LogSortKey, SortDirection } from './gameLogView'

/** 検索語を比べる形にする (前後の空白を除き、大文字小文字を区別しない) */
const normalize = (value: string): string => value.trim().toLowerCase()

const includes = (text: string | undefined, query: string): boolean => (text ?? '').toLowerCase().includes(query)

/** ランキング・ログの行を、ユーザー名か item で絞り込む。検索語が空なら、そのまま返す */
export function filterRankingRows(rows: RankingRow[], query: string): RankingRow[] {
  const q = normalize(query)
  if (!q) return rows
  return rows.filter((row) => includes(row.userName, q) || includes(row.item, q))
}

/** ユーザー別の行を、ユーザー名か、そのユーザーのログの item で絞り込む */
export function filterUserRows(rows: UserStatsRow[], state: GameStateType, query: string): UserStatsRow[] {
  const q = normalize(query)
  if (!q) return rows
  const matchedByItem = new Set(state.logs.filter((log) => includes(log.item, q)).map((log) => log.userId))
  return rows.filter((row) => includes(row.userName, q) || matchedByItem.has(row.userId))
}

/** ログの行を並べ替える (同じ値のときは、新しい順) */
export function sortLogRows(rows: RankingRow[], key: LogSortKey, direction: SortDirection): RankingRow[] {
  const sign = direction === 'asc' ? 1 : -1
  const compare = (a: RankingRow, b: RankingRow): number => {
    if (key === 'time') return a.createdAt - b.createdAt
    if (key === 'score') return a.score - b.score
    return a.userName.localeCompare(b.userName)
  }
  return [...rows].sort((a, b) => sign * compare(a, b) || b.createdAt - a.createdAt)
}
