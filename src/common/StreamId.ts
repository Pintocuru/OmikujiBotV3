// src/common/StreamId.ts
// 配信ID (1配信 = 1ファイル) の作り方と読み方。起動した日時 例 '20261020-2130' (StreamIdSchema に合う形)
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
