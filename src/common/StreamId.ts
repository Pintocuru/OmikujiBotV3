// src/common/StreamId.ts
// 配信ID (1配信 = 1ファイル) の作り方と読み方。配信の開始日時 例 '20261020-2130' (StreamIdSchema に合う形)
// 配信外 (枠のないとき) の記録は、その日の日付で1ファイルにまとめる 例 '20261020-off'
// OBS 側 (GameRanking)・サーバー・Console が同じ形式を使うので、ここに1つだけ置く

const pad2 = (n: number) => String(n).padStart(2, '0')

/** 配信ID を日時から作る。ローカル日時 */
export const createStreamId = (now: Date = new Date()): string =>
  `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-${pad2(now.getHours())}${pad2(now.getMinutes())}`

export interface ParsedStreamId {
  year: string
  month: string
  day: string
  hour: string
  minute: string
}

/** 配信ID を日時の各部分に分ける。形式が違えば null (日付が存在するかまでは見ない) */
export const parseStreamId = (streamId: string): ParsedStreamId | null => {
  const m = /^(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})$/.exec(streamId)
  return m ? { year: m[1], month: m[2], day: m[3], hour: m[4], minute: m[5] } : null
}

/** 配信外 (枠のないとき) の ID を日付から作る。ローカル日付。配信の ID (HHmm) とは形が違うので、0時0分開始の配信とも衝突しない */
export const createOffAirStreamId = (now: Date = new Date()): string =>
  `${now.getFullYear()}${pad2(now.getMonth() + 1)}${pad2(now.getDate())}-off`

/** 配信外の ID を日付の各部分に分ける。配信外の形式でなければ null (日付が存在するかまでは見ない) */
export const parseOffAirStreamId = (streamId: string): Pick<ParsedStreamId, 'year' | 'month' | 'day'> | null => {
  const m = /^(\d{4})(\d{2})(\d{2})-off$/.exec(streamId)
  return m ? { year: m[1], month: m[2], day: m[3] } : null
}

/** 配信外の ID か */
export const isOffAirStreamId = (streamId: string): boolean => parseOffAirStreamId(streamId) !== null
