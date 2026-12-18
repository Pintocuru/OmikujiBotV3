// src/generator/stores/MetaState/MetaStateService.test.ts
import { describe, expect, it, vi } from 'vitest'
import type { MetaUpdateEvent, NormalizedMeta } from '@/types/generator'

vi.mock('@/common/AppEnv', async (importOriginal) => ({ ...(await importOriginal<object>()), isDev: true }))
vi.mock('@/sdk/subscribe/GetServiceMeta', () => ({
  ServiceMetaWatcher: { getInstance: () => ({ fetchMeta: vi.fn() }) },
}))

import { ServiceMetaStore } from './MetaStateService'

// handleMeta は private。仮想配信パネル用の _devSetMeta は isLive: false にするので、private を直接呼ぶ
type Internal = { handleMeta(meta: NormalizedMeta): void }
const meta = (override: Partial<NormalizedMeta> = {}): NormalizedMeta => ({
  isLive: true,
  upVote: 0,
  viewer: 0,
  follower: 0,
  startTime: null,
  ...override,
})

describe('ServiceMetaStore: peak', () => {
  it('新しい配信 (非配信 → 配信中) が始まると、前の配信のピークを持ち越さない', () => {
    const store = ServiceMetaStore.getInstance()
    const internal = store as unknown as Internal
    const events: MetaUpdateEvent[] = []
    store.subscribe((e) => events.push(e))

    internal.handleMeta(meta({ isLive: true, viewer: 100 }))
    internal.handleMeta(meta({ isLive: false, viewer: 0 }))
    expect(store.getPeak().viewer).toBe(100) // 配信が終わってもピークは残る

    internal.handleMeta(meta({ isLive: true, viewer: 5 }))
    expect(store.getPeak().viewer).toBe(5)
    expect(events.at(-1)?.peakChanged.viewer).toBe(true) // 前の配信のピーク (100) を超えなくても、新しい配信のピークとして扱う
  })
})

describe('ServiceMetaStore: start / dispose', () => {
  it('start は何度呼んでも1回だけ、dispose で idle に戻り、もう一度 start できる', () => {
    const store = ServiceMetaStore.getInstance()
    store.dispose()
    expect(store.getStatus()).toBe('idle')
    store.start()
    store.start()
    expect(store.getStatus()).toBe('ready') // 開発モードはダミーデータですぐ ready
    store.dispose()
    expect(store.getStatus()).toBe('idle')
  })
})
