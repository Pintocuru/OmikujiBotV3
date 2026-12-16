// src/editor/content/connections/unreachableCommentEvent.ts
import type { CommentEventType, MikujiItemsType } from '@/types/OmikujiData'

/**
 * すべてのコメントで適用され、後ろのコメントイベントへ進ませないイベントか
 * - trigger 条件なし
 * - みくじ箱に追加条件のないおみくじがある
 */
export const isUnconditionalCommentEvent = (
  event: CommentEventType,
  items: MikujiItemsType | undefined
): boolean =>
  event.isEnabled &&
  event.trigger.conditions.length === 0 &&
  !!items?.some((item) => !item.lottery.criteria || item.lottery.criteria.conditions.length === 0)

/**
 * 到達できないおみくじがある状態か
 * - 自分が後ろを塞いでいる
 * - 前のイベントに塞がれている
 */
export const hasUnreachableCommentEvent = (
  current: CommentEventType,
  events: readonly CommentEventType[],
  getItems: (event: CommentEventType) => MikujiItemsType | undefined
): boolean => {
  if (!current.isEnabled) return false

  const index = events.findIndex((event) => event.id === current.id)
  if (index < 0) return false

  const blocksLater =
    isUnconditionalCommentEvent(current, getItems(current)) &&
    events.slice(index + 1).some((event) => event.isEnabled)
  const blockedByEarlier = events
    .slice(0, index)
    .some((event) => isUnconditionalCommentEvent(event, getItems(event)))

  return blocksLater || blockedByEarlier
}
