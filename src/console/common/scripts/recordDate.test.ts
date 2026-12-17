// src/console/common/scripts/recordDate.test.ts
import { describe, expect, it } from 'vitest'
import { dateKeyFromRecordedAt, dateKeyFromStreamId, toDateKey } from './recordDate'

// ローカル日時から作った ISO 文字列 (実行環境のタイムゾーンによらず、期待値が同じになる)
const iso = (y: number, mo: number, d: number, h = 0, mi = 0, s = 0) => new Date(y, mo - 1, d, h, mi, s).toISOString()

describe('toDateKey', () => {
  it('ローカルの年月日を 0 埋めで返す', () => {
    expect(toDateKey(new Date(2026, 0, 5, 12))).toBe('2026-01-05')
  })
  it('無効な Date は null', () => {
    expect(toDateKey(new Date('invalid'))).toBeNull()
  })
})

describe('dateKeyFromRecordedAt', () => {
  it('ローカル日時で日付を判定する', () => {
    expect(dateKeyFromRecordedAt(iso(2026, 12, 6, 12, 0))).toBe('2026-12-06')
  })
  it('深夜の境界 (23:59:59 と 00:00:00) で日付が分かれる', () => {
    expect(dateKeyFromRecordedAt(iso(2026, 12, 6, 23, 59, 59))).toBe('2026-12-06')
    expect(dateKeyFromRecordedAt(iso(2026, 12, 7, 0, 0, 0))).toBe('2026-12-07')
  })
  it('月末・年末をまたぐ', () => {
    expect(dateKeyFromRecordedAt(iso(2026, 12, 31, 23, 59, 59))).toBe('2026-12-31')
    expect(dateKeyFromRecordedAt(iso(2027, 1, 1, 0, 0, 0))).toBe('2027-01-01')
  })
  it('同じ日の複数の記録は同じ日付になる', () => {
    const keys = [iso(2026, 12, 6, 0, 5), iso(2026, 12, 6, 12), iso(2026, 12, 6, 23, 55)].map(dateKeyFromRecordedAt)
    expect(new Set(keys)).toEqual(new Set(['2026-12-06']))
  })
  it('UTC ではなくローカルの日付を返す', () => {
    const date = new Date(2026, 11, 6, 0, 30)
    const expected = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    expect(dateKeyFromRecordedAt(date.toISOString())).toBe(expected)
    expect(expected).toBe('2026-12-06')
  })
  it('読めない文字列は null', () => {
    expect(dateKeyFromRecordedAt('not a date')).toBeNull()
  })
})

describe('dateKeyFromStreamId', () => {
  it('配信ID の日付部分を返す', () => {
    expect(dateKeyFromStreamId('20261020-2130', 0)).toBe('2026-10-20')
  })
  it('深夜をまたいだ配信も、開始日の配信になる (updatedAt は見ない)', () => {
    const updatedAt = new Date(2026, 9, 21, 1, 30).getTime()
    expect(dateKeyFromStreamId('20261020-2330', updatedAt)).toBe('2026-10-20')
  })
  it('同じ日の複数の配信は同じ日付になる', () => {
    expect(dateKeyFromStreamId('20261020-0900', 0)).toBe(dateKeyFromStreamId('20261020-2130', 0))
  })
  it('日付形式でないときは updatedAt のローカル日付へフォールバックする', () => {
    expect(dateKeyFromStreamId('mock_stream', new Date(2026, 11, 6, 23, 59).getTime())).toBe('2026-12-06')
    expect(dateKeyFromStreamId('mock_stream', new Date(2026, 11, 7, 0, 0).getTime())).toBe('2026-12-07')
  })
  it('存在しない日付 (13月・2月30日) もフォールバックする', () => {
    const updatedAt = new Date(2026, 11, 6, 12).getTime()
    expect(dateKeyFromStreamId('20261320-2130', updatedAt)).toBe('2026-12-06')
    expect(dateKeyFromStreamId('20260230-2130', updatedAt)).toBe('2026-12-06')
  })
  it('日付形式でなく updatedAt もないときは null', () => {
    expect(dateKeyFromStreamId('mock_stream', 0)).toBeNull()
  })
})

describe('dateKeyFromStreamId (配信外)', () => {
  it('配信外の ID は、その日付の日になる', () => {
    expect(dateKeyFromStreamId('20261020-off', 0)).toBe('2026-10-20')
  })
})
