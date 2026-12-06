// src/i18n/console/index.test.ts
import { describe, expect, it } from 'vitest'
import { messages } from './index'

type Tree = { [key: string]: unknown }
const isTree = (value: unknown): value is Tree => typeof value === 'object' && value !== null && !Array.isArray(value)

/** { a: { b: 'x' } } → { 'a.b': 'x' } */
const flatten = (tree: Tree, prefix = ''): Record<string, unknown> =>
  Object.entries(tree).reduce<Record<string, unknown>>((acc, [key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return Object.assign(acc, isTree(value) ? flatten(value, path) : { [path]: value })
  }, {})

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort()

const ja = flatten(messages.ja)
const en = flatten(messages.en)

describe('console 辞書', () => {
  it('ja と en のキー構造が一致する', () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(ja).sort())
  })

  it.each(['ja', 'en'] as const)('%s の文言はすべて空でない文字列', (locale) => {
    for (const [key, value] of Object.entries(flatten(messages[locale]))) {
      expect(typeof value, key).toBe('string')
      expect((value as string).trim(), key).not.toBe('')
    }
  })

  it('補間は名前付きで、ja と en で同じ名前を使う(位置指定 {0} は不可)', () => {
    for (const [key, value] of Object.entries(ja)) {
      const jaNames = placeholders(value as string)
      expect(
        jaNames.some((name) => /^\d+$/.test(name)),
        key
      ).toBe(false)
      expect(placeholders(en[key] as string), key).toEqual(jaNames)
    }
  })
})
