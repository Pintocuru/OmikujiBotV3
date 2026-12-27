// src/editor/stores/composables/useDataHistory.test.ts
import { nextTick, ref } from 'vue'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { OmikujiDataSchema, OmikujiDataType } from '@/types/OmikujiData'
import type { ParseIssue } from '@/types/core/ParseIssues'
import { HISTORY_DEBOUNCE_MS, HISTORY_LIMIT, useDataHistory } from './useDataHistory'

const setup = () => {
  const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
  const hasChanged = ref(false)
  const history = useDataHistory(data, hasChanged, ref<ParseIssue[]>([]))
  const rename = history.step((name: string) => {
    data.value.meta.name = name
    hasChanged.value = true
  })
  return { data, hasChanged, history, rename }
}

const type = async (data: ReturnType<typeof setup>['data'], name: string) => {
  data.value.meta.name = name
  await nextTick()
}

describe('useDataHistory', () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] }))
  afterEach(() => void vi.useRealTimers())

  it('連続入力は1件にまとまり、undo / redo できる', async () => {
    const { data, history } = setup()
    const initial = data.value.meta.name
    await type(data, 'a')
    await type(data, 'ab')
    vi.advanceTimersByTime(HISTORY_DEBOUNCE_MS)
    history.undo()
    expect(data.value.meta.name).toBe(initial)
    expect(history.canUndo.value).toBe(false)
    history.redo()
    expect(data.value.meta.name).toBe('ab')
  })

  it('step は1件、同じ tick 内はまとめ、直前の入力とは分ける', async () => {
    const { data, history, rename } = setup()
    await type(data, 'typed')
    rename('x')
    rename('y')
    await Promise.resolve()
    history.undo()
    expect(data.value.meta.name).toBe('typed')
  })

  it('保存時点まで戻すと未保存でなくなる', async () => {
    const { data, hasChanged, history, rename } = setup()
    rename('saved')
    await Promise.resolve()
    history.markSaved()
    rename('next')
    await Promise.resolve()
    history.undo()
    expect(hasChanged.value).toBe(false)
    history.undo()
    expect(hasChanged.value).toBe(true)
    await nextTick()
    expect(history.canRedo.value).toBe(true)
    expect(data.value.meta.name).not.toBe('saved')
  })

  it('テーマは戻さず、履歴にも積まない', async () => {
    const { data, history, rename } = setup()
    rename('a')
    await Promise.resolve()
    data.value.settings.developer.daisyUiTheme = 'dark'
    await nextTick()
    history.undo()
    expect(data.value.settings.developer.daisyUiTheme).toBe('dark')
    expect(history.canUndo.value).toBe(false)
  })

  it('読み込みで履歴が空になり、上限を超えない', async () => {
    const { data, history, rename } = setup()
    for (let i = 0; i < HISTORY_LIMIT + 5; i++) {
      rename(`n${i}`)
      await Promise.resolve()
    }
    for (let i = 0; i < HISTORY_LIMIT; i++) history.undo()
    expect(history.canUndo.value).toBe(false)
    expect(data.value.meta.name).toBe('n4')
    history.resetting(() => (data.value = OmikujiDataSchema.parse({})))()
    expect(history.canRedo.value).toBe(false)
  })
})
