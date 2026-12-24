// src/generator/scripts/EventProcess/PlatformEventEvaluator.ts
import type { PlatformEventsEventType } from '@/types/OmikujiData'
import type { PlatformEventPayload } from '@/sdk/connection/OneSDKHub'

export function parsePlatformEventValues(payload: PlatformEventPayload) {
  return {
    eventKind: payload.event?.kind ?? '',
    eventPhase: payload.event?.phase ?? '',
    eventMessage: payload.message ?? '',
    eventUser: payload.user?.name ?? '',
  }
}

export function filterPlatformEvents(
  rules: readonly PlatformEventsEventType[],
  kind: string
): PlatformEventsEventType[] {
  return rules.filter((rule) => rule.isEnabled && rule.trigger.kinds.some((item) => item === kind))
}
