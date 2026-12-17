// src/common/StreamId.test.ts
import { describe, expect, it } from 'vitest'
import {
  createOffAirStreamId,
  createStreamId,
  isOffAirStreamId,
  parseOffAirStreamId,
  parseStreamId,
} from './StreamId'

describe('createStreamId', () => {
  it('ローカル日時から YYYYMMDD-HHmm を作る (ゼロ埋め)', () => {
    expect(createStreamId(new Date(2026, 0, 5, 9, 7))).toBe('20260105-0907')
  })
})

describe('parseStreamId', () => {
  it('配信ID を日時の各部分に分ける', () => {
    expect(parseStreamId('20261020-2130')).toEqual({ year: '2026', month: '10', day: '20', hour: '21', minute: '30' })
  })

  it('形式が違えば null', () => {
    expect(parseStreamId('mock-stream')).toBeNull()
    expect(parseStreamId('20261020-213')).toBeNull()
  })
})

describe('配信外の ID', () => {
  it('ローカル日付から YYYYMMDD-off を作る', () => {
    expect(createOffAirStreamId(new Date(2026, 0, 5, 23, 59))).toBe('20260105-off')
  })

  it('配信の ID とは区別でき、0時0分開始の配信 (20260105-0000) とも衝突しない', () => {
    expect(isOffAirStreamId('20260105-off')).toBe(true)
    expect(isOffAirStreamId('20260105-0000')).toBe(false)
    expect(parseStreamId('20260105-off')).toBeNull()
    expect(createOffAirStreamId(new Date(2026, 0, 5, 0, 0))).not.toBe(createStreamId(new Date(2026, 0, 5, 0, 0)))
  })

  it('日付の各部分に分ける。形式が違えば null', () => {
    expect(parseOffAirStreamId('20261020-off')).toEqual({ year: '2026', month: '10', day: '20' })
    expect(parseOffAirStreamId('20261020-2130')).toBeNull()
    expect(parseOffAirStreamId('off')).toBeNull()
  })
})
