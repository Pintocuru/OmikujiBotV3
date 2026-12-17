// src/console/common/scripts/recordDate.ts
// 記録・配信をカレンダーの日付ごとに分けるための、ローカル日付 'YYYY-MM-DD' を返す純粋関数
// formatDateTime と同じく、ローカル日時で判定する (UTC にしない)

import { parseOffAirStreamId, parseStreamId } from '@/common/StreamId'

const pad = (n: number) => String(n).padStart(2, '0')

/** Date → ローカルの 'YYYY-MM-DD'。無効な Date は null */
export function toDateKey(date: Date): string | null {
  if (Number.isNaN(date.getTime())) return null
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** ScoreRecord の recordedAt (ISO 日時文字列) → ローカルの 'YYYY-MM-DD'。読めなければ null */
export function dateKeyFromRecordedAt(recordedAt: string): string | null {
  return toDateKey(new Date(recordedAt))
}

/**
 * 配信ID ('20261020-2130')・配信外の ID ('20261020-off') の日付部分 → 'YYYY-MM-DD' (深夜をまたいだ配信も、開始日の配信になる)
 * 日付の形式でない (存在しない日付を含む) ときは、updatedAt のローカル日付へフォールバックする
 * それも読めなければ null
 */
export function dateKeyFromStreamId(streamId: string, updatedAt: number): string | null {
  const parsed = parseStreamId(streamId) ?? parseOffAirStreamId(streamId)
  if (parsed) {
    const [year, month, day] = [Number(parsed.year), Number(parsed.month), Number(parsed.day)]
    const d = new Date(year, month - 1, day)
    if (d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day) {
      return `${parsed.year}-${parsed.month}-${parsed.day}`
    }
  }
  return updatedAt ? toDateKey(new Date(updatedAt)) : null
}

/** ISO 日時 → <input type="datetime-local"> 用のローカル日時 ('YYYY-MM-DDTHH:mm')。読めなければ空文字 */
export function toLocalInputValue(iso: string): string {
  const date = new Date(iso)
  const key = toDateKey(date)
  return key ? `${key}T${pad(date.getHours())}:${pad(date.getMinutes())}` : ''
}
