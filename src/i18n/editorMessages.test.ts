// src/i18n/editorMessages.test.ts
import { describe, expect, it } from 'vitest'
import { editorMessages } from '@/i18n/editor'
import { mergeMessages } from '@/i18n/mergeLocaleMessages'

const isPlainObject = (v: unknown): boolean => typeof v === 'object' && v !== null && !Array.isArray(v)

// ja/ 配下の文言ファイルは、文言オブジェクト以外を export しない(mergeMessageModules が export を全て文言として扱うため)
const modules = import.meta.glob(['./editor/ja/**/*.ts', './ui/ja/**/*.ts', './manager/ja.ts', '!./**/*.test.ts'], {
  eager: true,
}) as Record<string, Record<string, unknown>>

describe('editor 系 i18n(editor・manager・ui)の ja/ 配下', () => {
  it('文言ファイルを読み込めている', () => {
    expect(Object.keys(modules).length).toBeGreaterThan(40)
  })

  it.each(Object.entries(modules))('%s の export はすべてメッセージオブジェクト', (_path, mod) => {
    for (const [name, value] of Object.entries(mod)) {
      expect(isPlainObject(value), `${name} がオブジェクトではありません`).toBe(true)
    }
  })

  it('対応ロケールは ja のみ', () => {
    expect(Object.keys(editorMessages)).toEqual(['ja'])
  })
})

describe('mergeMessages', () => {
  it('深くマージし、入力を書き換えない', () => {
    const a = { x: { a: 1 } }
    const b = { x: { b: 2 }, y: 3 }
    expect(mergeMessages(a, undefined, b)).toEqual({ x: { a: 1, b: 2 }, y: 3 })
    expect(a).toEqual({ x: { a: 1 } })
    expect(b).toEqual({ x: { b: 2 }, y: 3 })
  })
})
