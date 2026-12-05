// src/console/types/ConsoleStatus.ts
import { DaisyUIColorType } from '@/types/core'

// ?
export type ConsoleStatus = 'loading' | 'online' | 'offline' | 'error'

// ?
export type RankingSortOrder = 'high' | 'low' | 'new'

// ?
export type UserSortKey = 'name' | 'team' | 'score'
export type UserSortDirection = 'asc' | 'desc'

// ?
export type TeamFilter = 'all' | DaisyUIColorType

// チームの数 (0 = チーム区分なし)。定義は API の型 (src/types/api/teamSettings)
export { teamCounts, type TeamCountType } from '@/types/api'

// ?
export interface RankingRow {
  rank: number
  logId: string
  userId: string
  userName: string
  profileImage?: string
  score: number
  label: string
  createdAt: number
}

// ?
export interface TeamTotal {
  team: DaisyUIColorType
  memberScore: number
  teamScore: number
  totalScore: number
  memberCount: number
}
