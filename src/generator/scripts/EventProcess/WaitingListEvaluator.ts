// src/generator/scripts/EventProcess/WaitingListEvaluator.ts
import type { WaitingListEventType, WaitingListTimingType } from '@/types/OmikujiData'

export type WaitingEntry = { id: string; username: string; status: string }
/** 前回の id → status */
export type WaitingSnapshot = ReadonlyMap<string, string>
export type WaitingChange = { name: string; timing: WaitingListTimingType }

const timingByStatus: Record<string, WaitingListTimingType> = {
  playing: 'turn',
  completed: 'completed',
  pending: 'pending',
  canceled: 'canceled',
}

/**
 * 前回との差分から、遷移を拾う
 * - previous が null (最初のリスト) は、覚えるだけ
 * - 新しい項目は waiting なら「追加」、playing なら「順番到来」
 * - 完了・キャンセルから waiting に戻ったら「追加」
 */
export function diffWaitingList(previous: WaitingSnapshot | null, items: readonly WaitingEntry[]) {
  const next = new Map(items.map((item) => [item.id, item.status]))
  const changes: WaitingChange[] = []

  if (previous) {
    for (const { id, username, status } of items) {
      const before = previous.get(id)
      if (before === status) continue

      let timing: WaitingListTimingType | undefined
      if (before === undefined) {
        timing = status === 'waiting' ? 'added' : status === 'playing' ? 'turn' : undefined
      } else if (status === 'waiting') {
        timing = before === 'completed' || before === 'canceled' ? 'added' : undefined
      } else {
        timing = timingByStatus[status]
      }
      if (timing) changes.push({ name: username, timing })
    }
  }

  const waitingCount = items.filter((item) => item.status === 'waiting').length
  return { next, changes, waitingCount }
}

export function filterWaitingListEvents(
  rules: readonly WaitingListEventType[],
  timing: WaitingListTimingType
): WaitingListEventType[] {
  return rules.filter((rule) => rule.isEnabled && rule.trigger.timings.includes(timing))
}
