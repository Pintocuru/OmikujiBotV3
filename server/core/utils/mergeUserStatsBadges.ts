// server/core/utils/mergeUserStatsBadges.ts
import type { CommentBadgeType } from '@/types/core/CommentBadge'

const badgeKey = (badge: CommentBadgeType) => JSON.stringify([badge.url, badge.label])

/** url + label が同じバッジを重複させずに追加する */
export function mergeUserStatsBadges(
  current: readonly CommentBadgeType[],
  additions: readonly CommentBadgeType[]
): CommentBadgeType[] {
  const badges = new Map<string, CommentBadgeType>()
  for (const badge of current) badges.set(badgeKey(badge), badge)
  for (const badge of additions) badges.set(badgeKey(badge), badge)
  return [...badges.values()]
}

/** url + label が一致するバッジを取り除く (持っていないバッジは無視する) */
export function removeUserStatsBadges(
  current: readonly CommentBadgeType[],
  removals: readonly CommentBadgeType[]
): CommentBadgeType[] {
  const removed = new Set(removals.map(badgeKey))
  return current.filter((badge) => !removed.has(badgeKey(badge)))
}
