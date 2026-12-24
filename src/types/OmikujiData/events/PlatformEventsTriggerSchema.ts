// src/types/OmikujiData/events/PlatformEventsTriggerSchema.ts
import { z } from 'zod'
import { normalizedArray } from '@/types/core/ParsedDefault'

/** プラットフォームイベントの種類(OneSDK の events の kind) */
export const platformEventKinds = [
  'raid',
  'sub',
  'resub',
  'subgift',
  'watchStreak',
  'milestone',
  'adBreak',
  'redirect',
  'nicoad',
  'cruise',
  'ichiba',
  'programExtended',
  'rankingIn',
  'rankingUpdated',
  'visited',
] as const

export const PlatformEventKindSchema = z.enum(platformEventKinds)
export type PlatformEventKindType = z.infer<typeof PlatformEventKindSchema>

export const PlatformEventsTriggerSchema = z.object({
  kinds: normalizedArray(PlatformEventKindSchema, 'events.platformEvents.trigger.kinds'), // 空配列は対象なし
})
export type PlatformEventsTriggerType = z.infer<typeof PlatformEventsTriggerSchema>
