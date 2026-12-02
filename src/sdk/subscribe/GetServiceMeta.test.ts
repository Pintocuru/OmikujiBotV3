// src/sdk/subscribe/GetServiceMeta.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Service, ServiceMeta } from '@onecomme.com/onesdk/types/Service'

type Handler = (...args: never[]) => void
const hub = vi.hoisted(() => ({
  meta: null as null | ((payload: { service: { id: string }; data: unknown }) => void),
  services: null as null | ((services: unknown[]) => void),
  clear: null as null | ((id: string | null) => void),
  start: true,
}))

vi.mock('@/sdk/connection/OneSDKHub', () => ({
  addMetaListener: (fn: Handler) => ((hub.meta = fn as never), () => (hub.meta = null)),
  addServicesListener: (fn: Handler) => ((hub.services = fn as never), () => (hub.services = null)),
  addMetaClearListener: (fn: Handler) => ((hub.clear = fn as never), () => (hub.clear = null)),
  startOneSDK: () => Promise.resolve(hub.start),
}))
vi.mock('@/sdk/service/fetchServices', () => ({ fetchServices: vi.fn() }))

import { ServiceMetaWatcher } from './GetServiceMeta'

const svc = (id: string, meta?: ServiceMeta) => ({ id, meta }) as unknown as Service

describe('ServiceMetaWatcher', () => {
  let watcher: ServiceMetaWatcher
  let calls: ServiceMeta[][]

  beforeEach(async () => {
    hub.start = true
    watcher = ServiceMetaWatcher.getInstance()
    calls = []
    await watcher.fetchMeta((meta) => calls.push(meta))
  })

  it('何も届くまでは callback を呼ばない(取得できていない状態)', () => {
    expect(calls).toHaveLength(0)
  })

  it('枠一覧が届いたら(配信なしでも)1回呼ぶ', () => {
    hub.services?.([svc('a')])
    expect(calls).toEqual([[]])
  })

  it('配信中を先頭にして返し、meta は届いた項目だけ上書きする', () => {
    hub.services?.([svc('a', { isLive: false }), svc('b', { isLive: true, viewer: 3 })])
    expect(calls.at(-1)?.map((m) => m.viewer)).toEqual([3, undefined])

    hub.meta?.({ service: { id: 'b' }, data: { viewer: 10 } })
    expect(calls.at(-1)?.[0]).toMatchObject({ isLive: true, viewer: 10 })
  })

  it('meta.clear で該当の枠だけ消える', () => {
    hub.services?.([svc('a', { isLive: true }), svc('b', { isLive: true })])
    hub.clear?.('a')
    expect(calls.at(-1)).toHaveLength(1)
    hub.clear?.(null)
    expect(calls.at(-1)).toEqual([])
  })

  it('枠一覧から無くなった枠のメタは捨てる', () => {
    hub.services?.([svc('a', { isLive: true }), svc('b', { isLive: true })])
    hub.services?.([svc('b')])
    expect(calls.at(-1)).toHaveLength(1)
  })

  it('OneSDK に接続できなければ ok: false で、リスナーを外す', async () => {
    hub.start = false
    const result = await watcher.fetchMeta(() => {})
    expect(result).toEqual({ ok: false })
    expect(hub.meta).toBeNull()
  })
})
