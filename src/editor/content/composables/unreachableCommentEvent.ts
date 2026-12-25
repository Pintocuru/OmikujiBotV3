// src/editor/content/composables/unreachableCommentEvent.ts
import { getEventTarget, type CommentEventType, type MikujiItemsType } from '@/types/OmikujiData'

/**
 * すべてのコメントで適用され、後ろのコメントイベントへ進ませないイベントか
 * - trigger 条件なし
 * - シナリオ直接接続、またはみくじ箱に追加条件のないおみくじがある
 */
export const isUnconditionalCommentEvent = (event: CommentEventType, items: MikujiItemsType | undefined): boolean =>
  event.isEnabled &&
  event.trigger.conditions.length === 0 &&
  (getEventTarget(event).kind === 'scenario' ||
    !!items?.some((item) => !item.lottery.criteria || item.lottery.criteria.conditions.length === 0))

/**
 * 到達できないおみくじがある状態か
 * - 自分が後ろを塞いでいる
 * - 前のイベントに塞がれている
 */
export type UnreachableCommentEventWarning = { kind: 'blocksLater' } | { kind: 'blockedByEarlier'; blockerName: string }

export const findUnreachableCommentEventWarning = (
  current: CommentEventType,
  events: readonly CommentEventType[],
  getItems: (event: CommentEventType) => MikujiItemsType | undefined
): UnreachableCommentEventWarning | undefined => {
  if (!current.isEnabled) return undefined

  const index = events.findIndex((event) => event.id === current.id)
  if (index < 0) return undefined

  const blocker = events.slice(0, index).find((event) => isUnconditionalCommentEvent(event, getItems(event)))
  if (blocker) return { kind: 'blockedByEarlier', blockerName: blocker.name || blocker.id }

  const blocksLater =
    isUnconditionalCommentEvent(current, getItems(current)) && events.slice(index + 1).some((event) => event.isEnabled)
  return blocksLater ? { kind: 'blocksLater' } : undefined
}
