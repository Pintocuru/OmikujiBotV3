// src/generator/scripts/EventProcess/WaitingListProcessor.ts
import { useAppStore } from '@/generator/stores/useAppStore'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { ConditionalSubscription } from '@/generator/scripts/EventProcess/ConditionalSubscription'
import { createSerialQueue, fireEventRules } from '@/generator/scripts/EventProcess/fireEventRules'
import {
  diffWaitingList,
  filterWaitingListEvents,
  type WaitingSnapshot,
} from '@/generator/scripts/EventProcess/WaitingListEvaluator'
import { waitingListSubscriber } from '@/sdk/subscribe/GetWaitingList'
import type { OrderItem } from '@onecomme.com/onesdk/types/Order'

export class EventWaitingListProcessor {
  private store = useAppStore()
  private readonly omikujiProcessor = new OmikujiProcessor()
  private readonly enqueue = createSerialQueue('参加待ちイベント')

  private readonly subscription = new ConditionalSubscription<OrderItem[]>({
    label: '参加待ちリスト',
    isNeeded: () => Object.values(this.store.data.events.waitingList).some((rule) => rule.isEnabled),
    subscriber: waitingListSubscriber,
    createReceiver: () => {
      let previous: WaitingSnapshot | null = null
      return (items) => {
        const { next, changes, waitingCount } = diffWaitingList(previous, items)
        previous = next
        this.enqueue(async () => {
          this.store.externalEventState.update({ waitingCount })
          for (const { name, timing } of changes) {
            this.store.externalEventState.update({ waitingName: name, waitingTiming: timing })
            const rules = filterWaitingListEvents(Object.values(this.store.data.events.waitingList), timing)
            await fireEventRules(this.omikujiProcessor, rules, '参加待ちイベント')
          }
        })
      }
    },
  })

  start(): void {
    this.subscription.start()
  }

  stop(): void {
    this.subscription.stop()
  }
}
