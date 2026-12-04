// server/core/utils/mergeUserStatsBadges.ts
import type { CommentBadgeType } from '@/types/core/CommentBadge'

/** url + label が同じバッジを重複させずに追加する */
export function mergeUserStatsBadges(
  current: readonly CommentBadgeType[],
  additions: readonly CommentBadgeType[]
): CommentBadgeType[] {
  const badges = new Map<string, CommentBadgeType>()
  for (const badge of current) badges.set(JSON.stringify([badge.url, badge.label]), badge)
  for (const badge of additions) badges.set(JSON.stringify([badge.url, badge.label]), badge)
  return [...badges.values()]
}
