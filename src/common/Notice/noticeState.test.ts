// src/common/Notice/noticeState.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { notices, pushNotice, removeNotice, registerNoticeHost } from './noticeState'

describe('pushNotice の重複まとめ', () => {
  let unregister: Array<() => void> = []

  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
    // 両方の表示先にホストがある状態にする (scope をそのまま使うため)
    unregister = [registerNoticeHost('app'), registerNoticeHost('stage')]
  })

  afterEach(() => {
    notices.value.forEach((n) => removeNotice(n.id))
    unregister.forEach((fn) => fn())
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('同じ表示先で title と text が同じなら、kind が error 以外でも 1 件にまとまる', () => {
    pushNotice({ kind: 'warning', scope: 'stage', title: 'A', text: 'x' })
    pushNotice({ kind: 'warning', scope: 'stage', title: 'A', text: 'x' })
    expect(notices.value).toHaveLength(1)
  })

  it('kind が違っても、同じ文言なら 1 件にまとまり、新しい通知の kind で残る', () => {
    pushNotice({ kind: 'info', scope: 'stage', title: 'A' })
    pushNotice({ kind: 'error', scope: 'stage', title: 'A' })
    expect(notices.value).toHaveLength(1)
    expect(notices.value[0].kind).toBe('error')
  })

  it('title か text が違えばまとまらない', () => {
    pushNotice({ kind: 'warning', scope: 'stage', title: 'A', text: 'x' })
    pushNotice({ kind: 'warning', scope: 'stage', title: 'A', text: 'y' })
    pushNotice({ kind: 'warning', scope: 'stage', title: 'B', text: 'x' })
    expect(notices.value).toHaveLength(3)
  })

  it('表示先が違えば、同じ文言でもまとまらない', () => {
    pushNotice({ kind: 'warning', scope: 'stage', title: 'A' })
    pushNotice({ kind: 'warning', scope: 'app', title: 'A' })
    expect(notices.value).toHaveLength(2)
  })

  it('まとめた通知は、表示時間が延びる (古いタイマーでは消えない)', () => {
    pushNotice({ kind: 'warning', scope: 'stage', title: 'A', durationMs: 1000 })
    vi.advanceTimersByTime(800)
    pushNotice({ kind: 'warning', scope: 'stage', title: 'A', durationMs: 1000 })
    vi.advanceTimersByTime(800)
    expect(notices.value).toHaveLength(1)
    vi.advanceTimersByTime(300)
    expect(notices.value).toHaveLength(0)
  })
})

describe('ホストが無い間の通知', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.stubGlobal('window', globalThis)
  })

  afterEach(() => {
    notices.value.forEach((n) => removeNotice(n.id))
    vi.useRealTimers()
    vi.unstubAllGlobals()
  })

  it('ホストが現れるまで、自動で消えない', () => {
    pushNotice({ kind: 'info', title: 'early', durationMs: 1000 })
    vi.advanceTimersByTime(60_000)
    expect(notices.value.map((n) => n.title)).toEqual(['early'])
  })

  it('ホストが現れたときから、表示時間を数え始める', () => {
    pushNotice({ kind: 'info', title: 'early', durationMs: 1000 })
    vi.advanceTimersByTime(60_000)

    const unregister = registerNoticeHost('app')
    vi.advanceTimersByTime(999)
    expect(notices.value).toHaveLength(1)
    vi.advanceTimersByTime(1)
    expect(notices.value).toHaveLength(0)
    unregister()
  })

  it('app 宛の通知は、stage のホストだけが現れたとき、stage に出す', () => {
    pushNotice({ kind: 'info', scope: 'app', title: 'early' })

    const unregister = registerNoticeHost('stage')
    expect(notices.value[0].scope).toBe('stage')
    unregister()
  })
})
