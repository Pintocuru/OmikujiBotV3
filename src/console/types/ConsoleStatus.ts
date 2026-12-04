// src/console/types/ConsoleStatus.ts
import { DaisyUIColorType } from '@/types/core'

// ?
export type ConsoleStatus = 'loading' | 'online' | 'offline' | 'error'

// ?
export type RankingSortOrder = 'high' | 'low' | 'new'

// ?
export type UserSortKey = 'recent' | 'score' | 'name'

// ?
export type TeamFilter = 'all' | 'none' | DaisyUIColorType

// チームの数 (0 = チーム区分なし)。定義は API の型 (src/types/api/teamSettings)
export { teamCounts, type TeamCountType } from '@/types/api'

// ?
export interface RankingRow {
  rank: number
  logId: string
  userId: string
  userName: string
  profileImage?: string // アイコンの URL (保存されていなければなし)
  score: number
  label: string // 表示用の得点 (保存されていなければ score を文字にしたもの)
  createdAt: number
}

// ?
export interface TeamTotal {
  team: DaisyUIColorType
  memberScore: number // メンバーの得点の合計
  teamScore: number // チーム自体の得点 (ユーザーに依らない)
  totalScore: number // memberScore + teamScore
  memberCount: number
}
