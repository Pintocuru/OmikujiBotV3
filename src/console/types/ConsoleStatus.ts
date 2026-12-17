// src/console/types/ConsoleStatus.ts
import { DaisyUIColorType } from '@/types/core'

// 画面の読み込みの状態
export type ConsoleStatus = 'loading' | 'online' | 'offline' | 'error'

// ゲームログのランキングの並び (high: 高い順 / low: 低い順 / new: 新しい順)
export type RankingSortOrder = 'high' | 'low' | 'new'

// ユーザー一覧の並べ替え
export type UserSortKey = 'name' | 'team' | 'score' | 'gift' | 'recent'
export type UserSortDirection = 'asc' | 'desc'

// ユーザー一覧の列 (表示・非表示の切り替え対象)
export type UserColumnKey = 'user' | 'team' | 'score' | 'gift' | 'time' | 'latestComment'

// チームでの絞り込み
export type TeamFilter = 'all' | DaisyUIColorType

// チームの数 (0 = チーム区分なし)。定義は API の型 (src/types/api/teamSettings)
export { teamCounts, type TeamCountType } from '@/types/api'

// ゲームログのランキング・ログ一覧の1行
export interface RankingRow {
  rank: number
  logId: string
  userId: string
  userName: string
  profileImage?: string
  score: number
  label: string
  showScore: boolean // label が点数そのものでないとき、点数も併記する
  item?: string // ログの item (検索の対象)
  flag?: boolean // ログの flag
  createdAt: number
}

// チームごとの得点の合計
export interface TeamTotal {
  team: DaisyUIColorType
  memberScore: number
  teamScore: number
  totalScore: number
  memberCount: number
}
