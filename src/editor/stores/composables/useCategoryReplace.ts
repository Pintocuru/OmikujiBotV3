// src/editor/stores/composables/useCategoryReplace.ts
import type { Ref } from 'vue'
import { eventCategory, type DataCategoryType, type OmikujiDataType } from '@/types/OmikujiData'

/**
 * カテゴリ単位のデータ置き換え(JSON直接編集用)
 * 値は呼び出し側で検証済みであること(検証は helpers/JsonEditor/jsonEditCore.ts)
 */
export function useCategoryReplace(data: Ref<OmikujiDataType>, hasChanged: Ref<boolean>) {
  const replaceCategory = (category: DataCategoryType, value: unknown) => {
    const target = (eventCategory as readonly string[]).includes(category) ? data.value.events : data.value.assets
    ;(target as unknown as Record<string, unknown>)[category] = value
    hasChanged.value = true
  }

  return { replaceCategory }
}
