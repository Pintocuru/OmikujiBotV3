// src/sdk/subscribe/GetPlatformEvents.ts
import { addPlatformEventListener, type PlatformEventPayload } from '@/sdk/connection/OneSDKHub'
import { createHubSubscriber } from './createHubSubscriber'

/** プラットフォームイベント(レイド・サブスク・広告など)の購読 */
export const platformEventSubscriber = createHubSubscriber<PlatformEventPayload>(addPlatformEventListener)
