// src/console/common/scripts/streamMeta.test.ts
import { describe, expect, it } from 'vitest'
import type { ServiceMeta } from '@onecomme.com/onesdk/types/Service'
import { formatCount, formatElapsed, primaryLiveMeta, startTimeMsOf } from './streamMeta'

const T1 = 1_700_000_000_000
const T2 = 1_700_003_600_000

describe('startTimeMsOf', () => {
  it('keeps millisecond timestamps and converts seconds', () => {
    expect(startTimeMsOf({ startTime: T1 })).toBe(T1)
    expect(startTimeMsOf({ startTime: 1_700_000_000 })).toBe(T1)
  })

  it('returns null when startTime is missing or invalid', () => {
    expect(startTimeMsOf({})).toBeNull()
    expect(startTimeMsOf({ startTime: 0 })).toBeNull()
  })
})

describe('primaryLiveMeta', () => {
  it('picks the earliest live stream and ignores offline ones', () => {
    const metas: ServiceMeta[] = [
      { isLive: true, startTime: T2, title: '後発' },
      { isLive: false, startTime: T1 - 1000, title: '終了済み' },
      { isLive: true, startTime: T1, title: '先発' },
    ]
    expect(primaryLiveMeta(metas)?.title).toBe('先発')
  })

  it('returns null when nothing is live', () => {
    expect(primaryLiveMeta([{ isLive: false }, {}])).toBeNull()
  })
})

describe('formatElapsed', () => {
  it('formats hours, minutes and seconds', () => {
    expect(formatElapsed(T1, T1)).toBe('0:00:00')
    expect(formatElapsed(T1, T1 + 3_661_000)).toBe('1:01:01')
    expect(formatElapsed(T1, T1 + 90_061_000)).toBe('25:01:01')
  })

  it('returns empty without a start time and clamps future starts', () => {
    expect(formatElapsed(null, T1)).toBe('')
    expect(formatElapsed(T2, T1)).toBe('0:00:00')
  })
})

describe('formatCount', () => {
  it('formats numbers with separators and passes strings through', () => {
    expect(formatCount(12345)).toBe('12,345')
    expect(formatCount('1.2万')).toBe('1.2万')
    expect(formatCount(undefined)).toBe('')
  })
})
