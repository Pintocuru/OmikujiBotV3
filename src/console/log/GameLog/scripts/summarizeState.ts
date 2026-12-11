// src/console/log/GameLog/scripts/summarizeState.ts
// 1つの eventKey の GameState から、LiveConsole で表示する形を作る (純粋関数)
import { formatStreamId as formatStreamIdWithLocale } from '@/console/common/scripts/formatters'
import type { RankingSortOrder, RankingRow } from '@/console/types'
import type { GameLogType, GameStateType } from '@/types/api'

/** 自己ベストの基準 (高い順 / 低い順) */
export type BestOrder = Exclude<RankingSortOrder, 'new'>

/** ユーザー別の統計の1行 */
export type UserRow = {
  userId: string
  userName: string
  profileImage?: string
  totalDraws: number
  totalPoints: number
  bestScore: number
  bestLabel: string | null
  bestShowScore: boolean
  lastPlayedAt: number
}
