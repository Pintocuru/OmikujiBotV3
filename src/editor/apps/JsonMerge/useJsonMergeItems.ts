// src/editor/apps/JsonMerge/useJsonMergeItems.ts
import { computed, ref, watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useI18n } from 'vue-i18n'
import { JsonMergeItemSchema, type JsonMergeItemType } from '@/types/OmikujiData'
import { generateId } from '@/types/core'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'

/**
 * jsonMerge の一覧の操作 (追加・複製・削除・並べ替え・項目更新)
 * 状態は store (data.jsonMerge) だけが持つ。ローカルにコピーを持たない
 * (store 側が配列ごと置き換わるので、コピーを持つと子コンポーネントの更新を上書きしてしまう)
 */
export function useJsonMergeItems() {
  const store = useOmikujiStore()
  const { data } = storeToRefs(store)
  const { t } = useI18n()

  // v-model (ドラッグでの並べ替え) 用
  const items = computed<JsonMergeItemType[]>({
    get: () => data.value.jsonMerge,
    set: (next) => store.updateJsonMerge([...next]),
  })

  // 選択中のマージ元 (id)
  const selectedId = ref<string | null>(null)
  const selectedItem = computed(() => items.value.find((item) => item.id === selectedId.value) ?? null)

  // 未選択(または存在しない id)なら先頭を選ぶ
  watch(
    items,
    (list) => {
      if (!list.some((item) => item.id === selectedId.value)) selectedId.value = list[0]?.id ?? null
    },
    { immediate: true }
  )

  const updateItem = (id: string, patch: Partial<JsonMergeItemType>) => {
    store.updateJsonMerge(items.value.map((item) => (item.id === id ? { ...item, ...patch } : item)))
  }

  const addItem = () => {
    const newItem = JsonMergeItemSchema.parse({})
    store.updateJsonMerge([...items.value, newItem])
    selectedId.value = newItem.id
  }

  const duplicateItem = (id: string) => {
    const index = items.value.findIndex((item) => item.id === id)
    if (index < 0) return
    const source = items.value[index]
    const newId = generateId()
    const duplicated: JsonMergeItemType = {
      ...JSON.parse(JSON.stringify(source)),
      id: newId,
      key: newId,
      name: `${source.name}${t('jsonMerge.settings.copySuffix')}`,
    }
    const next = [...items.value]
    next.splice(index + 1, 0, duplicated)
    store.updateJsonMerge(next)
    selectedId.value = newId
  }

  const removeItem = (id: string) => {
    const index = items.value.findIndex((item) => item.id === id)
    if (index < 0) return
    const next = items.value.filter((item) => item.id !== id)
    store.updateJsonMerge(next)
    if (selectedId.value === id) selectedId.value = next[Math.max(0, index - 1)]?.id ?? null
  }

  return { items, selectedId, selectedItem, updateItem, addItem, duplicateItem, removeItem }
}
