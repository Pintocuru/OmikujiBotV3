// src/sdk/subscribe/createHubSubscriber.ts
import { startOneSDK } from '@/sdk/connection/OneSDKHub'

export interface HubSubscriber<T> {
  /** 購読する。もう一度呼ぶと、前回の購読は解除される */
  subscribe: (callback: (value: T) => void) => Promise<boolean>
  unsubscribe: () => void
}

export function createHubSubscriber<T>(addListener: (listener: (value: T) => void) => () => void): HubSubscriber<T> {
  let remove: (() => void) | null = null

  const unsubscribe = () => {
    remove?.()
    remove = null
  }

  return {
    unsubscribe,
    async subscribe(callback) {
      unsubscribe()
      const current = addListener(callback)
      remove = current
      const ok = await startOneSDK()
      if (!ok) {
        current()
        if (remove === current) remove = null
      }
      return ok
    },
  }
}
