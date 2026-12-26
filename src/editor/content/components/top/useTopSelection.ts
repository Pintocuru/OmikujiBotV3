// src/editor/content/components/top/useTopSelection.ts
import { computed, ref } from 'vue'
import type { TagTargetCategory } from '@/editor/stores/composables/useBulkTags'

// 選択モードは同時に1セクションだけ。カテゴリをまたいだ選択はしない。保存もしない
const activeCategory = ref<TagTargetCategory | null>(null)
const selected = ref(new Set<string>())
const fromUntagged = ref(false)

/**
 * TOPページの選択モード。タグ以外の一括操作を足す場合もこの状態を使う
 */
export function useTopSelection() {
  const isSelecting = (category: TagTargetCategory) => activeCategory.value === category
  const isSelected = (id: string) => selected.value.has(id)

  const select = (ids: string[]) => (selected.value = new Set(ids))

  const toggle = (id: string) => {
    const next = new Set(selected.value)
    if (!next.delete(id)) next.add(id)
    selected.value = next
  }

  const start = (category: TagTargetCategory, ids: string[] = [], untaggedEntry = false) => {
    activeCategory.value = category
    fromUntagged.value = untaggedEntry
    select(ids)
  }

  const exit = () => {
    activeCategory.value = null
    fromUntagged.value = false
    select([])
  }

  return {
    fromUntagged: computed(() => fromUntagged.value),
    isSelecting,
    isSelected,
    select,
    toggle,
    start,
    exit,
  }
}
