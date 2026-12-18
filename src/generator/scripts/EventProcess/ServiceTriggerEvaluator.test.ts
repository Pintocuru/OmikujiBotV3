// src/generator/scripts/EventProcess/ServiceTriggerEvaluator.test.ts
import { describe, expect, it } from 'vitest'
import type { MetaUpdateEvent, NormalizedMeta } from '@/types/generator'
import type { ServiceTriggerType } from '@/types/OmikujiData'
import { evaluateServiceTrigger, isStateTrigger } from './ServiceTriggerEvaluator'

const meta = (override: Partial<NormalizedMeta> = {}): NormalizedMeta => ({
  isLive: true,
  upVote: 0,
  viewer: 0,
  follower: 0,
  startTime: null,
  ...override,
})

const event = (
  current: Partial<NormalizedMeta>,
  previous: Partial<NormalizedMeta> | null,
  peakChanged = { upVote: false, viewer: false }
): MetaUpdateEvent => ({
  current: meta(current),
  previous: previous ? meta(previous) : null,
  peak: { upVote: 0, viewer: 0 },
  peakChanged,
})

const viewerTrigger = (comparison: string, value = 0) =>
  ({ condition: 'viewer', viewer: { comparison, value } }) as unknown as ServiceTriggerType

describe('evaluateServiceTrigger', () => {
  it('loop: 指定値の倍数を、増えながら超えた瞬間だけ true', () => {
    const trigger = viewerTrigger('loop', 10)
    expect(evaluateServiceTrigger(trigger, event({ viewer: 10 }, { viewer: 9 }))).toBe(true)
    expect(evaluateServiceTrigger(trigger, event({ viewer: 21 }, { viewer: 19 }))).toBe(true)
    expect(evaluateServiceTrigger(trigger, event({ viewer: 15 }, { viewer: 12 }))).toBe(false)
    expect(evaluateServiceTrigger(trigger, event({ viewer: 9 }, { viewer: 10 }))).toBe(false)
  })

  it('follower: 増えたときだけ true。最初の観測 (previous なし) では false', () => {
    const trigger = { condition: 'follower' } as unknown as ServiceTriggerType
    expect(evaluateServiceTrigger(trigger, event({ follower: 5 }, { follower: 4 }))).toBe(true)
    expect(evaluateServiceTrigger(trigger, event({ follower: 5 }, null))).toBe(false)
  })

  it('lowerBound / upperBound / equal は「状態トリガー」として扱う', () => {
    expect(isStateTrigger(viewerTrigger('lowerBound', 10))).toBe(true)
    expect(isStateTrigger(viewerTrigger('equal', 10))).toBe(true)
    expect(isStateTrigger(viewerTrigger('increased'))).toBe(false)
    expect(isStateTrigger(viewerTrigger('loop', 10))).toBe(false)
  })

  it('未知の condition は発火しない', () => {
    expect(evaluateServiceTrigger({ condition: 'unknown' } as unknown as ServiceTriggerType, event({}, meta()))).toBe(
      false
    )
  })
})
