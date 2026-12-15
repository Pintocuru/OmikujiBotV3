// src/generator/stores/ReactionManager/ReactionTotals.ts
import { shallowReactive } from 'vue'
import { reactionKeys } from '@/types/OmikujiData'
import type { YoutubeReactionType } from '@/types/OmikujiData'
import { REACTION_HISTORY_MAX } from '@/generator/GeneratorConstants'

/**
 * リアクションの累計。累計 (total) は Vue のリアクティブな状態として持つ (getTotal / getGrandTotal を computed で読める)。
 * history は内部の判定用で、リアクティブにしない。
 */
export class ReactionTotals {
  private history: { timestamp: number; type: YoutubeReactionType }[] = []
  private readonly total = shallowReactive(
    Object.fromEntries(reactionKeys.map((k) => [k, 0])) as Record<YoutubeReactionType, number>
  )

  add(reactions: Record<string, number>, now: number): number {
    let sum = 0
    for (const type in reactions) {
      const count = reactions[type]
      sum += count
      if (this.total[type as YoutubeReactionType] !== undefined) {
        const reactionType = type as YoutubeReactionType
        this.total[reactionType] += count
        for (let i = 0; i < count; i++) this.history.push({ timestamp: now, type: reactionType })
      }
    }
    if (this.history.length > REACTION_HISTORY_MAX) {
      this.history.splice(0, this.history.length - REACTION_HISTORY_MAX)
    }
    return sum
  }

  getTotal(types: YoutubeReactionType[]): number {
    return types.reduce((acc, t) => acc + this.total[t], 0)
  }

  getGrandTotal(): number {
    return Object.values(this.total).reduce((a, b) => a + b, 0)
  }

  getRecentCount(types: YoutubeReactionType[], windowMs: number, now: number): number {
    const target = new Set(types)
    const from = now - windowMs
    let count = 0
    for (let i = this.history.length - 1; i >= 0; i--) {
      const item = this.history[i]
      if (item.timestamp <= from) break
      if (target.has(item.type)) count++
    }
    return count
  }

  getHistory() {
    return [...this.history]
  }

  reset(): void {
    this.history = []
    for (const key in this.total) this.total[key as YoutubeReactionType] = 0
  }
}
