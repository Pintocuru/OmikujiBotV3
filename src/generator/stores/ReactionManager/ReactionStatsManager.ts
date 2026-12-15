// src/generator/stores/ReactionManager/ReactionStatsManager.ts
import { ReactionTotals } from './ReactionTotals'
import type { ReactionStatsManagerType } from '@/types/generator'
import type { YoutubeReactionType } from '@/types/OmikujiData'

export class ReactionStatsManager implements ReactionStatsManagerType {
  private totals = new ReactionTotals()

  record(reactions: Record<string, number>): void {
    this.totals.add(reactions, Date.now())
  }

  getTotal(types: YoutubeReactionType[]) {
    return this.totals.getTotal(types)
  }
  getGrandTotal() {
    return this.totals.getGrandTotal()
  }
  getRecentCount(types: YoutubeReactionType[], windowMs: number, now = Date.now()) {
    return this.totals.getRecentCount(types, windowMs, now)
  }
  getHistory() {
    return this.totals.getHistory()
  }

  reset(): void {
    this.totals.reset()
  }
}
