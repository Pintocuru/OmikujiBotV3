// src/editor/helpers/JsonEditor/useJsonEditEntry.ts
// JSON直接編集ダイアログの入口(開くカテゴリ)。サイドバーとダイアログで共有するため、モジュール内で1つだけ持つ
import { ref } from 'vue'
import type { DataCategoryType } from '@/types/OmikujiData'

const target = ref<DataCategoryType | null>(null)

export const useJsonEditEntry = () => {
  const openJsonEdit = (category: DataCategoryType) => {
    target.value = category
  }
  const closeJsonEdit = () => {
    target.value = null
  }
  return { target, openJsonEdit, closeJsonEdit }
}
