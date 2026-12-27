// src/editor/stores/composables/useBulkTags.test.ts
import { ref } from 'vue'
import { describe, expect, it } from 'vitest'
import { OmikujiDataSchema, OmikujiDataType } from '@/types/OmikujiData'
import type { ParseIssue } from '@/types/core/ParseIssues'
import { useAssetCRUD } from './useAssetCRUD'
import { useBulkTags } from './useBulkTags'
import { useDataHistory } from './useDataHistory'
import { useEventCRUD } from './useEventCRUD'

const setup = () => {
  const data = ref<OmikujiDataType>(OmikujiDataSchema.parse({}))
  const hasChanged = ref(false)
  const { addEvent } = useEventCRUD(data, hasChanged)
  const ids = [addEvent('comments', { tags: ['a'] }), addEvent('comments'), addEvent('comments')]
  const history = useDataHistory(data, hasChanged, ref<ParseIssue[]>([]))
  hasChanged.value = false
  const edit = history.step(useBulkTags(data, hasChanged).bulkEditTags)
  const tags = () => data.value.events.comments.map((event) => event.tags)
  return { data, hasChanged, history, ids, edit, tags }
}

describe('useBulkTags', () => {
  it('選択した項目だけに重複なく追加し、1回の undo で戻る', async () => {
    const { history, hasChanged, ids, edit, tags } = setup()
    edit('comments', ids.slice(0, 2), { add: [' a ', 'b', ''] })
    await Promise.resolve()
    expect(tags()).toEqual([['a', 'b'], ['a', 'b'], []])
    expect(hasChanged.value).toBe(true)
    history.undo()
    expect(tags()).toEqual([['a'], [], []])
    expect(history.canUndo.value).toBe(false)
  })

  it('選択中の全項目から外す。変化がなければ未保存にしない', () => {
    const { hasChanged, ids, edit, tags } = setup()
    edit('comments', ids, { remove: ['x'] })
    expect(hasChanged.value).toBe(false)
    edit('comments', ids, { remove: ['a'] })
    expect(tags()).toEqual([[], [], []])
  })

  it('assets は key で指定する', () => {
    const { data, hasChanged, edit } = setup()
    useAssetCRUD(data, hasChanged).addAsset('mikuji')
    const [key] = Object.keys(data.value.assets.mikuji)
    edit('mikuji', [key], { add: ['b'] })
    expect(data.value.assets.mikuji[key].tags).toEqual(['b'])
  })
})
