// src/editor/sidebar/composables/useCategoryVisibility.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const store = new Map<string, string>()

// 保存値を読み直すため、毎回モジュールを読み込み直す
const load = async () => {
  vi.resetModules()
  const mod = await import('./useCategoryVisibility')
  return { key: mod.CATEGORY_VISIBILITY_STORAGE_KEY, ...mod.useCategoryVisibility() }
}

describe('useCategoryVisibility', () => {
  beforeEach(() => {
    store.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('標準は3カテゴリと、イベントがあるカテゴリを表示する', async () => {
    const { isCategoryVisible } = await load()
    expect(isCategoryVisible('comments', 0)).toBe(true)
    expect(isCategoryVisible('timers', 0)).toBe(true)
    expect(isCategoryVisible('services', 0)).toBe(true)
    expect(isCategoryVisible('surveys', 0)).toBe(false)
    expect(isCategoryVisible('surveys', 1)).toBe(true)
  })

  it('利用者の切り替えを保存して復元する', async () => {
    const first = await load()
    first.setCategoryVisible('comments', false)
    first.setCategoryVisible('pads', true)

    const second = await load()
    expect(second.isCategoryVisible('comments', 5)).toBe(false)
    expect(second.isCategoryVisible('pads', 0)).toBe(true)
    expect(JSON.parse(store.get(second.key) ?? '')).toEqual({ comments: false, pads: true })
  })

  it('壊れた保存値は無視する', async () => {
    store.set('omikujibot:eventCategoryVisibility', 'null{')
    const { isCategoryVisible } = await load()
    expect(isCategoryVisible('comments', 0)).toBe(true)
  })
})
