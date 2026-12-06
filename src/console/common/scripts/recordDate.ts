// src/console/common/scripts/recordDate.ts
// 記録・配信をカレンダーの日付ごとに分けるための、ローカル日付 'YYYY-MM-DD' を返す純粋関数
// formatDateTime と同じく、ローカル日時で判定する (UTC にしない)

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
 * 配信ID ('20261020-2130') の日付部分 → 'YYYY-MM-DD' (深夜をまたいだ配信も、開始日の配信になる)
 * 日付の形式でない (存在しない日付を含む) ときは、updatedAt のローカル日付へフォールバックする
 * それも読めなければ null
 */
export function dateKeyFromStreamId(streamId: string, updatedAt: number): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/.exec(streamId)
  if (m) {
    const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
    const d = new Date(year, month - 1, day)
    if (d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day) return `${m[1]}-${m[2]}-${m[3]}`
  }
  return updatedAt ? toDateKey(new Date(updatedAt)) : null
}
