// src/console/common/scripts/formatters.test.ts
import { describe, expect, it } from 'vitest'
import { formatDateTime, formatNumber, formatStreamId, formatTime } from './formatters'

// ローカル日時から timestamp を作る (実行環境のタイムゾーンによらず期待値を組み立てる)
const ts = (y: number, mo: number, d: number, h = 0, mi = 0, s = 0) => new Date(y, mo - 1, d, h, mi, s).getTime()

const pad = (n: number) => String(n).padStart(2, '0')
const localDateTime = (y: number, mo: number, d: number, h = 0, mi = 0, s = 0) =>
  `${y}/${pad(mo)}/${pad(d)} ${pad(h)}:${pad(mi)}:${pad(s)}`
const localTime = (h: number, mi: number, s: number) => `${pad(h)}:${pad(mi)}:${pad(s)}`
const localStream = (y: number, mo: number, d: number, h: number, mi: number) =>
  `${y}/${pad(mo)}/${pad(d)} ${pad(h)}:${pad(mi)}`

describe('formatNumber', () => {
  it('ja: 桁区切りと小数 2 桁', () => {
    expect(formatNumber(1234.567, 'ja')).toBe('1,234.57')
    expect(formatNumber(1000, 'ja')).toBe('1,000')
  })
  it('en: 桁区切り', () => {
    expect(formatNumber(1234.5, 'en')).toBe('1,234.5')
  })
  it('th: アラビア数字のまま桁区切り', () => {
    const out = formatNumber(1234.5, 'th')
    expect(out).toMatch(/1/)
    expect(out).not.toMatch(/๑|๒|๓/)
  })
})

describe('formatDateTime', () => {
  const t = ts(2026, 12, 12, 21, 30, 5)
  const expected = localDateTime(2026, 12, 12, 21, 30, 5)

  it('ja: 西暦 YYYY/MM/DD HH:mm:ss', () => {
    expect(formatDateTime(t, 'ja')).toBe(expected)
  })
  it('en: 西暦の年が出る', () => {
    expect(formatDateTime(t, 'en')).toBe(expected)
  })
  it('ko / zh: 西暦の年が出る', () => {
    expect(formatDateTime(t, 'ko')).toBe(expected)
    expect(formatDateTime(t, 'zh')).toBe(expected)
  })
  it('th: 仏暦にならず 2026 のまま', () => {
    const out = formatDateTime(t, 'th')
    expect(out).toContain('2026')
    expect(out).not.toContain('2569')
    expect(out).toBe(expected)
  })
  it('0 時ちょうどが 24: にならない', () => {
    const midnight = ts(2026, 12, 12, 0, 0, 0)
    const out = formatDateTime(midnight, 'en')
    expect(out).toContain('00:00:00')
    expect(out).not.toContain('24:')
  })
  it('0 / falsy は -', () => {
    expect(formatDateTime(0, 'ja')).toBe('-')
  })
})

describe('formatTime', () => {
  it('時分秒のみ', () => {
    const t = ts(2026, 12, 12, 21, 30, 5)
    expect(formatTime(t, 'ja')).toBe(localTime(21, 30, 5))
  })
  it('0 は -', () => {
    expect(formatTime(0, 'ja')).toBe('-')
  })
})

describe('formatStreamId', () => {
  it('正常な配信IDを秒なし日時にする', () => {
    expect(formatStreamId('20261020-2130', 'ja')).toBe(localStream(2026, 10, 20, 21, 30))
  })
  it('形式違いはそのまま', () => {
    expect(formatStreamId('mock_stream', 'ja')).toBe('mock_stream')
    expect(formatStreamId('2026-10-20', 'en')).toBe('2026-10-20')
  })
  it('存在しない日付はそのまま', () => {
    expect(formatStreamId('20261340-9999', 'ja')).toBe('20261340-9999')
    expect(formatStreamId('20260230-2130', 'ja')).toBe('20260230-2130')
  })
})

describe('formatStreamId (配信外)', () => {
  it('配信外の ID は日付だけにする', () => {
    expect(formatStreamId('20261020-off', 'ja')).toBe('2026/10/20')
  })

  it('存在しない日付はそのまま返す', () => {
    expect(formatStreamId('20261340-off', 'ja')).toBe('20261340-off')
  })
})
