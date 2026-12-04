// src/console/control/UsersConsole/scripts/badgeDiff.ts
// アプリ付与バッジの「編集前 → 編集後」の差分 (追加・削除) と、その適用 (純粋関数)
// 置き換えではなく差分で送るのは、編集中に Generator が付与したバッジを消さないため
import type { CommentBadgeType } from '@/types/core/CommentBadge'

export interface BadgeDiff {
  added: CommentBadgeType[]
  removed: CommentBadgeType[]
}

// バッジの同一性。サーバー (mergeUserStatsBadges) と同じく url + label
const keyOf = (badge: CommentBadgeType) => JSON.stringify([badge.url, badge.label])

export function diffBadges(original: readonly CommentBadgeType[], draft: readonly CommentBadgeType[]): BadgeDiff {
  const before = new Set(original.map(keyOf))
  const after = new Set(draft.map(keyOf))
  return {
    added: draft.filter((badge) => !before.has(keyOf(badge))),
    removed: original.filter((badge) => !after.has(keyOf(badge))),
  }
}

/** 差分を適用する (サーバーと同じ順序: 削除 → 追加。重複は除く) */
export function applyBadgeDiff(current: readonly CommentBadgeType[], diff: BadgeDiff): CommentBadgeType[] {
  const removed = new Set(diff.removed.map(keyOf))
  const badges = new Map<string, CommentBadgeType>()
  for (const badge of current) if (!removed.has(keyOf(badge))) badges.set(keyOf(badge), badge)
  for (const badge of diff.added) badges.set(keyOf(badge), badge)
  return [...badges.values()]
}
