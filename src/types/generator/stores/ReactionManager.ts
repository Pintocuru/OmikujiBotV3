// src/types/generator/stores/ReactionManager.ts
import type { YoutubeReactionType } from '@/types/OmikujiData'

export interface ReactionStatsManagerType {
  record(reactions: Record<string, number>): void
  getTotal(types: YoutubeReactionType[]): number
  getGrandTotal(): number
  getRecentCount(types: YoutubeReactionType[], windowMs: number, now?: number): number
  reset(): void
  getHistory(): { timestamp: number; type: YoutubeReactionType }[]
}
