// src/common/ErrorInfo/connectionBadge.test.ts
import { describe, expect, it } from 'vitest'
import { resolveConnectionBadge } from './connectionBadge'

const base = { status: 'ready', receive: 'connected', http: 'available', isFile: false } as const

describe('resolveConnectionBadge', () => {
  it('通常起動で全部つながっていれば、3秒で消える「接続済み」', () => {
    expect(resolveConnectionBadge(base)).toMatchObject({ kind: 'connected', autoHideMs: 3000 })
  })

  it('初期化中・受信の接続中は「接続中」', () => {
    expect(resolveConnectionBadge({ ...base, status: 'initializing' }).kind).toBe('connecting')
    expect(resolveConnectionBadge({ ...base, receive: 'connecting' }).kind).toBe('connecting')
  })

  it('致命的な失敗(status=error)だけが「未接続」', () => {
    expect(resolveConnectionBadge({ ...base, status: 'error' }).kind).toBe('error')
  })

  it('表示は出せていて受信できないときは、出しっぱなしの案内(自動で消さない)', () => {
    const badge = resolveConnectionBadge({ ...base, receive: 'disconnected', http: 'unavailable' })
    expect(badge.kind).toBe('receive-lost')
    expect(badge.autoHideMs).toBeUndefined()
    expect(badge.detail).toBeTruthy()
  })

  it('file:// で受信はできるとき、原因が file:// だと伝える', () => {
    const badge = resolveConnectionBadge({ ...base, http: 'unavailable', isFile: true })
    expect(badge.kind).toBe('http-limited')
    expect(badge.detail).toContain('file://')
  })

  it('file:// 以外で HTTP が使えないときは、わんコメの HTTP API の話にする', () => {
    const badge = resolveConnectionBadge({ ...base, http: 'unavailable', isFile: false })
    expect(badge.detail).not.toContain('file://')
  })

  it('データ不一致があるときは、接続が正常でも「接続済み」と出さない', () => {
    const badge = resolveConnectionBadge({ ...base, mismatches: ['ui: characterStage', 'ui: commentBubble'] })
    expect(badge.kind).toBe('data-mismatch')
    expect(badge.autoHideMs).toBeUndefined()
    expect(badge.detail).toContain('characterStage')
  })

  it('HTTP の状態が不明のあいだは、通常の「接続済み」', () => {
    expect(resolveConnectionBadge({ ...base, http: 'unknown' }).kind).toBe('connected')
  })
})
