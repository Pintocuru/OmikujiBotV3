// src/common/StreamId.test.ts
import { describe, expect, it } from 'vitest'
import { createStreamId, parseStreamId } from './StreamId'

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
