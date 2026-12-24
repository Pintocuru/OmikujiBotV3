// src/generator/scripts/EventProcess/ConditionalSubscription.ts
import { watch } from 'vue'
import type { HubSubscriber } from '@/sdk/subscribe/createHubSubscriber'
import { retryUntilSuccess } from '@/sdk/connection/retryUntilSuccess'
import { describeError, showErrorNotice } from '@/generator/scripts/Notice/showNotice'

/**
 * 対象のイベントがある間だけ、購読する
 * データが差し替わってイベントが増減したら、購読を始める・やめる
 */
export class ConditionalSubscription<T> {
  private stopWatch: (() => void) | null = null
  private cancelRetry: (() => void) | null = null
  private session = 0

  constructor(
    private readonly options: {
      label: string
      isNeeded: () => boolean
      subscriber: HubSubscriber<T>
      /** 購読を始めるたびに呼び、受け取り側を作る(差分の基準はここで作り直す) */
      createReceiver: () => (value: T) => void
    }
  ) {}

  start(): void {
    this.stop()
    this.stopWatch = watch(this.options.isNeeded, (needed) => (needed ? this.open() : this.close()), {
      immediate: true,
    })
  }

  stop(): void {
    this.stopWatch?.()
    this.stopWatch = null
    this.close()
  }

  private open(): void {
    this.close()
    const session = this.session
    const { label, subscriber, createReceiver } = this.options
    const receive = createReceiver()
    const subscribe = () =>
      subscriber.subscribe((value) => {
        if (session === this.session) receive(value)
      })

    subscribe()
      .then((ok) => {
        if (ok || session !== this.session) return
        console.warn(`${label}の購読失敗: つながるまで再試行します`)
        this.cancelRetry = retryUntilSuccess(async () => session === this.session && (await subscribe()))
      })
      .catch((error) => {
        console.error(`${label}の購読失敗`, error)
        showErrorNotice(`${label}の購読に失敗しました: ${describeError(error)}`)
      })
  }

  private close(): void {
    this.session++
    this.cancelRetry?.()
    this.cancelRetry = null
    this.options.subscriber.unsubscribe()
  }
}
