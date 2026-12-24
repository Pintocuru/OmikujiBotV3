// src/generator/scripts/EventProcess/PlatformEventsProcessor.ts
import { useAppStore } from '@/generator/stores/useAppStore'
import { OmikujiProcessor } from '@/generator/scripts/EventProcess/OmikujiProcessor'
import { ConditionalSubscription } from '@/generator/scripts/EventProcess/ConditionalSubscription'
import { createSerialQueue, fireEventRules } from '@/generator/scripts/EventProcess/fireEventRules'
import { filterPlatformEvents, parsePlatformEventValues } from '@/generator/scripts/EventProcess/PlatformEventEvaluator'
import { platformEventSubscriber } from '@/sdk/subscribe/GetPlatformEvents'
import type { PlatformEventPayload } from '@/sdk/connection/OneSDKHub'

export class EventPlatformEventsProcessor {
  private store = useAppStore()
  private readonly omikujiProcessor = new OmikujiProcessor()
  private readonly enqueue = createSerialQueue('プラットフォームイベント')

  private readonly subscription = new ConditionalSubscription<PlatformEventPayload>({
    label: 'プラットフォームイベント',
    isNeeded: () => Object.values(this.store.data.events.platformEvents).some((rule) => rule.isEnabled),
    subscriber: platformEventSubscriber,
    createReceiver: () => (payload) =>
      this.enqueue(async () => {
        const values = parsePlatformEventValues(payload)
        const rules = filterPlatformEvents(Object.values(this.store.data.events.platformEvents), values.eventKind)
        this.store.externalEventState.update(values)
        await fireEventRules(this.omikujiProcessor, rules, 'プラットフォームイベント')
      }),
  })

  start(): void {
    this.subscription.start()
  }

  stop(): void {
    this.subscription.stop()
  }
}
