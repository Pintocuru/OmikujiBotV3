// server/core/utils/redact.test.ts
import { describe, expect, it } from 'vitest'
import { redactSecrets } from './redact'

describe('redactSecrets: パターンによるマスク', () => {
  it('Bearer トークン (通常の空白)', () => {
    const out = redactSecrets('Authorization: Bearer sk-abc123def456')
    expect(out).toBe('Authorization: Bearer [REDACTED]')
  })
  it('小文字の bearer や、JSON 内の Bearer も対象', () => {
    expect(redactSecrets('{"h":"bearer abc.def-ghi"}')).toBe('{"h":"bearer [REDACTED]"}')
  })
  it('x-api-key ヘッダー形式 (キー全体を消す)', () => {
    const out = redactSecrets('x-api-key: sk-ant-xyz-999')
    expect(out).not.toContain('xyz-999')
    expect(out).toContain('x-api-key: [REDACTED]')
  })
  it('クエリ形式 (キーだけ消して、続くパラメーターは残す)', () => {
    expect(redactSecrets('https://h.example/v1?api_key=zzz-12345678&x=1')).toBe(
      'https://h.example/v1?api_key=[REDACTED]&x=1'
    )
  })
  it('JSON 形式', () => {
    expect(redactSecrets('{"api_key":"abc-12345","other":1}')).toBe('{"api_key":"[REDACTED]","other":1}')
  })
  it('sk-… / AIza… 形式のトークンが文中にあっても消す', () => {
    const out = redactSecrets('invalid key sk-proj-AbCdEf123456 and AIzaSyA1b2C3d4E5f6G7h8I9j0K1l2M3')
    expect(out).not.toMatch(/sk-proj|AIza/)
  })
  it('普通の文章や URL は変えない', () => {
    const text = 'Rate limit exceeded for https://api.example.com/v1/chat/completions (model m1)'
    expect(redactSecrets(text)).toBe(text)
  })
})

describe('redactSecrets: 実際のキーの完全一致', () => {
  it('パターンに当たらない形のキーも、文中のすべての出現を消す', () => {
    const out = redactSecrets('bad key my-secret-9999 / again my-secret-9999', ['my-secret-9999'])
    expect(out).toBe('bad key [REDACTED] / again [REDACTED]')
  })
  it('JSON に埋め込まれてエスケープされた形も消す', () => {
    const key = 'ab"cd\\ef'
    const embedded = JSON.stringify({ message: `key=${key}` })
    expect(redactSecrets(embedded, [key])).not.toContain('cd')
  })
  it('短いキーが長いキーの一部でも、取り残さない', () => {
    expect(redactSecrets('key-long-123', ['key-long', 'key-long-123'])).toBe('[REDACTED]')
  })
  it('空のキーは無視する', () => {
    expect(redactSecrets('abc', [''])).toBe('abc')
  })
})
