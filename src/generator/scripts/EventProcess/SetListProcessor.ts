// src/generator/scripts/EventProcess/SetListProcessor.ts
import { useAppStore } from '@/generator/stores/useAppStore'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { ConditionalSubscription } from '@/generator/scripts/EventProcess/ConditionalSubscription'
import { createSerialQueue, fireEventRules } from '@/generator/scripts/EventProcess/fireEventRules'
import {
  diffSetList,
  emptySetListSnapshot,
  filterSetListEvents,
} from '@/generator/scripts/EventProcess/SetListEvaluator'
import { setListSubscriber } from '@/sdk/subscribe/GetSetList'
import type { SetListUpdate } from '@/sdk/connection/OneSDKHub'

export class EventSetListProcessor {
  private store = useAppStore()
  private readonly omikujiProcessor = new OmikujiProcessor()
  private readonly enqueue = createSerialQueue('セットリストイベント')

  private readonly subscription = new ConditionalSubscription<SetListUpdate>({
    label: 'セットリスト',
    isNeeded: () => Object.values(this.store.data.events.setList).some((rule) => rule.isEnabled),
    subscriber: setListSubscriber,
    createReceiver: () => {
      let previous = emptySetListSnapshot
      return (update) => {
        const { next, changes } = diffSetList(previous, update)
        previous = next
        this.enqueue(async () => {
          for (const { title, name, timing } of changes) {
            this.store.externalEventState.update({ setListTitle: title, setListName: name, setListTiming: timing })
            const rules = filterSetListEvents(Object.values(this.store.data.events.setList), timing)
            await fireEventRules(this.omikujiProcessor, rules, 'セットリストイベント')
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
