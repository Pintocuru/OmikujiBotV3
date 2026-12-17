// src/console/log/GameLog/scripts/summarizeState.ts
// 1つの eventKey の GameState から、LiveConsole で表示する形を作る (純粋関数)
import { formatStreamId as formatStreamIdWithLocale } from '@/console/common/scripts/formatters'
import type { RankingSortOrder, RankingRow } from '@/console/types'
import type { GameLogType, GameStateType } from '@/types/api'

/** 自己ベストの基準 (高い順 / 低い順) */
export type BestOrder = Exclude<RankingSortOrder, 'new'>

/** ユーザー別の統計の1行 */
export interface UserStatsRow {
  userId: string
  userName: string
  profileImage?: string
  totalDraws: number
  totalPoints: number
  bestScore: number
  /** 自己ベストの表示用ラベル (ログが1件もないユーザーは null。画面では '-') */
  bestLabel: string | null
  /** bestLabel が点数そのものでないとき、点数も併記する */
  bestShowScore: boolean
  lastPlayedAt: number
}

/**
 * userId → 表示名 (いちばん新しいログの userName を採用。どのログにもなければ userId)
 */
export function resolveUserNames(logs: GameLogType[]): Map<string, string> {
  const latest = new Map<string, { name: string; at: number }>()
  for (const log of logs) {
    if (!log.userName) continue
    const prev = latest.get(log.userId)
    if (!prev || log.createdAt >= prev.at) latest.set(log.userId, { name: log.userName, at: log.createdAt })
  }
  return new Map([...latest].map(([userId, v]) => [userId, v.name]))
}

const nameOf = (names: Map<string, string>, userId: string) => names.get(userId) ?? userId

// userMap のアイコン (userId が 'constructor' などでも、プロトタイプの値を拾わないよう hasOwn で確認する)
const iconOf = (state: GameStateType, userId: string): string | undefined =>
  (Object.hasOwn(state.userMap, userId) ? state.userMap[userId].profileImage : undefined) || undefined

/**
 * ランキング (high: 高い順 / low: 低い順 / new: 新しい順)
 * unique が true のときは、1ユーザーにつき1件だけ (high / low は自己ベスト、new は最新)
 */
export function buildRanking(
  state: GameStateType,
  options: { sortOrder: RankingSortOrder; unique: boolean; limit?: number }
): RankingRow[] {
  const { sortOrder, unique, limit } = options
  const names = resolveUserNames(state.logs)

  const compare = (a: GameLogType, b: GameLogType): number => {
    if (sortOrder === 'high') return b.score - a.score || b.createdAt - a.createdAt
    if (sortOrder === 'low') return a.score - b.score || b.createdAt - a.createdAt
    return b.createdAt - a.createdAt
  }

  let logs = [...state.logs].sort(compare)
  if (unique) {
    const seen = new Set<string>()
    logs = logs.filter((log) => (seen.has(log.userId) ? false : (seen.add(log.userId), true)))
  }
  if (limit !== undefined) logs = logs.slice(0, limit)

  return logs.map((log, index) => ({
    rank: index + 1,
    logId: log.id,
    userId: log.userId,
    userName: nameOf(names, log.userId),
    profileImage: iconOf(state, log.userId),
    score: log.score,
    label: log.item || String(log.score),
    showScore: Boolean(log.item) && log.item !== String(log.score),
    ...(log.item ? { item: log.item } : {}),
    ...(log.flag !== undefined ? { flag: log.flag } : {}),
    createdAt: log.createdAt,
  }))
}

/**
 * ユーザー別の統計 (累計ポイントの多い順)
 * 自己ベストは userMap.bestScore ではなく、ログから bestOrder の基準で求める
 */
export function buildUserRows(state: GameStateType, bestOrder: BestOrder = 'high'): UserStatsRow[] {
  const names = resolveUserNames(state.logs)
  // 基準ごとの最良ログ (1ユーザー1件) をランキングと同じ計算から取る
  const bestRows = new Map(buildRanking(state, { sortOrder: bestOrder, unique: true }).map((row) => [row.userId, row]))
  const lastPlayed = new Map<string, number>()
  for (const log of state.logs) lastPlayed.set(log.userId, Math.max(lastPlayed.get(log.userId) ?? 0, log.createdAt))

  return Object.values(state.userMap)
    .map((stats) => {
      const best = bestRows.get(stats.userId)
      return {
        userId: stats.userId,
        userName: nameOf(names, stats.userId),
        profileImage: stats.profileImage || undefined,
        totalDraws: stats.totalDraws,
        totalPoints: stats.totalPoints,
        bestScore: best ? best.score : 0,
        bestLabel: best ? best.label : null,
        bestShowScore: best ? best.showScore : false,
        lastPlayedAt: lastPlayed.get(stats.userId) ?? 0,
      }
    })
    .sort((a, b) => b.totalPoints - a.totalPoints || b.totalDraws - a.totalDraws)
}

/**
 * eventKey の表示名 (記録側が渡した display.label。古い記録など、なければ eventKey のまま)
 */
export const eventLabelOf = (state: GameStateType | undefined, eventKey: string): string =>
  state?.display?.label || eventKey

/**
 * ログ一覧 (新しい順)
 */
export function buildLogRows(state: GameStateType): RankingRow[] {
  return buildRanking(state, { sortOrder: 'new', unique: false })
}

/**
 * 配信ID ('20261020-2130') を読みやすくする。形式が違えば、そのまま返す
 */
export function formatStreamId(streamId: string, locale: string = 'ja'): string {
  return formatStreamIdWithLocale(streamId, locale)
}
