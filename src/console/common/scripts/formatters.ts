// src/console/common/scripts/formatters.ts
// LiveConsole の各画面 (pads / users / games) で共通の、日時・数値の表示用の整形 (純粋関数)

import { parseOffAirStreamId } from '@/common/StreamId'

/** console の言語コード → Intl 用タグ。未知は ja-JP */
const LOCALE_TAGS: Record<string, string> = {
  ja: 'ja-JP',
  en: 'en-US',
  ko: 'ko-KR',
  zh: 'zh-CN',
  // 西暦・アラビア数字に固定 (th-TH 既定は仏暦)
  th: 'th-TH-u-ca-gregory-nu-latn',
}

export function toIntlLocale(locale: string = 'ja'): string {
  return LOCALE_TAGS[locale] ?? 'ja-JP'
}

const numberFormatters = new Map<string, Intl.NumberFormat>()
const dateTimeFormatters = new Map<string, Intl.DateTimeFormat>()
const timeFormatters = new Map<string, Intl.DateTimeFormat>()
const streamIdFormatters = new Map<string, Intl.DateTimeFormat>()

function getNumberFormatter(tag: string): Intl.NumberFormat {
  let f = numberFormatters.get(tag)
  if (!f) {
    f = new Intl.NumberFormat(tag, { maximumFractionDigits: 2 })
    numberFormatters.set(tag, f)
  }
  return f
}

function getDateTimeFormatter(tag: string): Intl.DateTimeFormat {
  let f = dateTimeFormatters.get(tag)
  if (!f) {
    f = new Intl.DateTimeFormat(tag, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
    dateTimeFormatters.set(tag, f)
  }
  return f
}

function getTimeFormatter(tag: string): Intl.DateTimeFormat {
  let f = timeFormatters.get(tag)
  if (!f) {
    f = new Intl.DateTimeFormat(tag, {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hourCycle: 'h23',
    })
    timeFormatters.set(tag, f)
  }
  return f
}

function getStreamIdFormatter(tag: string): Intl.DateTimeFormat {
  let f = streamIdFormatters.get(tag)
  if (!f) {
    f = new Intl.DateTimeFormat(tag, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    })
    streamIdFormatters.set(tag, f)
  }
  return f
}

/** parts から `YYYY/MM/DD HH:mm:ss` 形式を組み立て (ja 従来表示を維持) */
function joinDateTime(parts: Intl.DateTimeFormatPart[]): string {
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('year')}/${get('month')}/${get('day')} ${get('hour')}:${get('minute')}:${get('second')}`
}

function joinTime(parts: Intl.DateTimeFormatPart[]): string {
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('hour')}:${get('minute')}:${get('second')}`
}

function joinStreamId(parts: Intl.DateTimeFormatPart[]): string {
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return `${get('year')}/${get('month')}/${get('day')} ${get('hour')}:${get('minute')}`
}

export function formatDateTime(timestamp: number, locale: string = 'ja'): string {
  if (!timestamp) return '-'
  const parts = getDateTimeFormatter(toIntlLocale(locale)).formatToParts(new Date(timestamp))
  return joinDateTime(parts)
}

export function formatTime(timestamp: number, locale: string = 'ja'): string {
  if (!timestamp) return '-'
  const parts = getTimeFormatter(toIntlLocale(locale)).formatToParts(new Date(timestamp))
  return joinTime(parts)
}

export function formatNumber(value: number, locale: string = 'ja'): string {
  return getNumberFormatter(toIntlLocale(locale)).format(value)
}

/**
 * 配信ID ('20261020-2130') を読みやすくする。配信外の ID ('20261020-off') は日付だけにする (「配信外」の表示は呼び出し側)。形式が違えばそのまま返す。
 * 存在しない日付でも例外にせずそのまま返す。
 */
export function formatStreamId(streamId: string, locale: string = 'ja'): string {
  const off = parseOffAirStreamId(streamId)
  if (off) return formatOffAirDate(off, locale) ?? streamId
  const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/.exec(streamId)
  if (!m) return streamId
  const year = Number(m[1])
  const month = Number(m[2])
  const day = Number(m[3])
  const hour = Number(m[4])
  const minute = Number(m[5])
  const d = new Date(year, month - 1, day, hour, minute)
  if (
    d.getFullYear() !== year ||
    d.getMonth() + 1 !== month ||
    d.getDate() !== day ||
    d.getHours() !== hour ||
    d.getMinutes() !== minute
  ) {
    return streamId
  }
  const parts = getStreamIdFormatter(toIntlLocale(locale)).formatToParts(d)
  return joinStreamId(parts)
}

/** 配信外の ID の日付を 'YYYY/MM/DD' にする。存在しない日付なら null */
function formatOffAirDate(parts: { year: string; month: string; day: string }, locale: string): string | null {
  const year = Number(parts.year)
  const month = Number(parts.month)
  const day = Number(parts.day)
  const d = new Date(year, month - 1, day)
  if (d.getFullYear() !== year || d.getMonth() + 1 !== month || d.getDate() !== day) return null
  const joined = joinStreamId(getStreamIdFormatter(toIntlLocale(locale)).formatToParts(d))
  return joined.slice(0, joined.lastIndexOf(' '))
}
