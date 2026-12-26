// src/editor/assets/scenarios/components/items/useStepKindVisibility.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const store = new Map<string, string>()

// 保存値を読み直すため、毎回モジュールを読み込み直す
const load = async () => {
  vi.resetModules()
  const mod = await import('./useStepKindVisibility')
  return { key: mod.STEP_KIND_VISIBILITY_STORAGE_KEY, ...mod.useStepKindVisibility() }
}

describe('useStepKindVisibility', () => {
  beforeEach(() => {
    store.clear()
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  it('標準はメッセージとサウンドだけ表示し、現在のステップの種類は見せる', async () => {
    const { isStepKindVisible } = await load()
    expect(isStepKindVisible('message', 'message')).toBe(true)
    expect(isStepKindVisible('sound', 'message')).toBe(true)
    expect(isStepKindVisible('post', 'message')).toBe(false)
    expect(isStepKindVisible('variable', 'message')).toBe(false)
    expect(isStepKindVisible('wordParty', 'message')).toBe(false)
    expect(isStepKindVisible('gameScript', 'message')).toBe(false)
    expect(isStepKindVisible('scenarioCall', 'message')).toBe(false)
    // 既存データの post ステップでは、選択状態を見せるため表示する
    expect(isStepKindVisible('post', 'post')).toBe(true)
  })

  it('利用者の切り替えを保存して復元する', async () => {
    const first = await load()
    first.setStepKindVisible('post', true)
    first.setStepKindVisible('variable', false)

    const second = await load()
    expect(second.isStepKindVisible('post', 'message')).toBe(true)
    // 明示的に非表示にしても、現在のステップの種類は選択状態を見せるため表示する
    expect(second.isStepKindVisible('variable', 'variable')).toBe(true)
    expect(second.isStepKindVisible('variable', 'message')).toBe(false)
    expect(JSON.parse(store.get(second.key) ?? '')).toEqual({ post: true, variable: false })
  })

  it('壊れた保存値は無視する', async () => {
    store.set('omikujibot:stepKindVisibility', 'null{')
    const { isStepKindVisible } = await load()
    expect(isStepKindVisible('sound', 'message')).toBe(true)
    expect(isStepKindVisible('post', 'message')).toBe(false)
  })
})
