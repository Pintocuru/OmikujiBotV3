// src/generator/scripts/EventProcess/ReactionTriggerEvaluator.test.ts
import { describe, expect, it } from 'vitest'
import { ReactionStatsManager } from '@/generator/stores/ReactionManager/ReactionStatsManager'
import { ReactionTriggerSchema } from '@/types/OmikujiData'
import { evaluateReactionTrigger } from './ReactionTriggerEvaluator'

describe('evaluateReactionTrigger windowReach', () => {
  it('直近N秒で閾値に達した瞬間に1回だけ発火し、閾値未満へ戻ると再武装する', () => {
    const stats = new ReactionStatsManager()
    const trigger = ReactionTriggerSchema.parse({
      reactions: ['heart'],
      comparison: 'windowReach',
      value: 3,
      windowSeconds: 10,
    })
    const now = Date.now()
    let state = { previousTotal: 0, windowArmed: true }

    stats.record({ heart: 2 })
    let result = evaluateReactionTrigger(trigger, stats, state, 0, now)
    expect(result.fired).toBe(false)
    state = result.state

    stats.record({ heart: 1 })
    result = evaluateReactionTrigger(trigger, stats, state, 2, now)
    expect(result.fired).toBe(true)
    state = result.state

    stats.record({ heart: 1 })
    result = evaluateReactionTrigger(trigger, stats, state, 3, now)
    expect(result.fired).toBe(false)
    state = result.state

    // 記録前に閾値未満へ戻っていた波として扱う
    stats.record({ heart: 1 })
    result = evaluateReactionTrigger(trigger, stats, state, 2, now)
    expect(result.fired).toBe(true)
  })

  it('対象外リアクションは直近回数に入れない', () => {
    const stats = new ReactionStatsManager()
    const trigger = ReactionTriggerSchema.parse({
      reactions: ['heart'],
      comparison: 'windowReach',
      value: 2,
      windowSeconds: 10,
    })
    stats.record({ smile: 10 })
    const result = evaluateReactionTrigger(trigger, stats, { previousTotal: 0, windowArmed: true }, 0)
    expect(result.fired).toBe(false)
  })
})
