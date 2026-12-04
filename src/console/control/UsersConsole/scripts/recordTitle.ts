// src/console/control/UsersConsole/scripts/recordTitle.ts
// 「記録してリセット」のタイトルの候補 (純粋関数)
// 前回と同じタイトルで、番号だけ変わることが多いため、直近のタイトルの末尾の番号を +1 した値を最初から入れる
import { SCORE_RECORD_TITLE_MAX } from '@/types/api'

const toHalfWidth = (text: string) => text.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0))
const toFullWidth = (text: string) => text.replace(/[0-9]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0xfee0))

/**
 * タイトルの最後の数字を +1 する。数字がなければそのまま (前回と同じタイトル)
 * - 桁数 (01 → 02) と、全角数字 (３ → ４) は保つ
 */
export function suggestNextTitle(previous: string): string {
  const match = /([0-9０-９]+)(?!.*[0-9０-９])/.exec(previous)
  if (!match) return previous

  const digits = toHalfWidth(match[1])
  const next = (BigInt(digits) + BigInt(1)).toString().padStart(digits.length, '0')
  const text = /[０-９]/.test(match[1]) ? toFullWidth(next) : next
  return (previous.slice(0, match.index) + text + previous.slice(match.index + match[1].length)).slice(
    0,
    SCORE_RECORD_TITLE_MAX
  )
}

/** 新しい記録から順に並んだタイトルから、空欄と重複を除いた直近の候補 */
export function recentTitles(titlesNewestFirst: readonly string[], limit = 5): string[] {
  return [...new Set(titlesNewestFirst.map((title) => title.trim()).filter((title) => title !== ''))].slice(0, limit)
}
