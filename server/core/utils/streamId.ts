// server/core/utils/streamId.ts
// 配信ID (1配信 = 1ファイル) の作り方。日時 例 '20261020-2130' (StreamIdSchema に合う形)
// src/console/common/scripts/streamId.ts (ゲームログ) と同じ形式。サーバーから src/console を参照しないため、ここに置く
export const createStreamId = (date: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}-${pad(date.getHours())}${pad(date.getMinutes())}`
}
