// src/editor/sidebar/composables/useCategoryVisibility.ts
import { ref } from 'vue'
import { eventCategory, type EventCategoryType } from '@/types/OmikujiData'

// エディター側の表示設定(データJSONには入れない)
export const CATEGORY_VISIBILITY_STORAGE_KEY = 'omikujibot:eventCategoryVisibility'

// 利用者が切り替えていないときに表示するカテゴリ
const DEFAULT_VISIBLE: readonly EventCategoryType[] = ['comments', 'timers', 'services']

// 利用者が切り替えたカテゴリだけを持つ(true: 表示 / false: 非表示)
type Overrides = Partial<Record<EventCategoryType, boolean>>

const readOverrides = (): Overrides => {
  try {
    const parsed = JSON.parse(localStorage.getItem(CATEGORY_VISIBILITY_STORAGE_KEY) ?? '{}') as Record<string, unknown>
    return Object.fromEntries(
      eventCategory.filter((c) => typeof parsed?.[c] === 'boolean').map((c) => [c, parsed[c] as boolean])
    )
  } catch {
    return {}
  }
}

// サイドバーとTOPページで共有する
let overrides: ReturnType<typeof ref<Overrides>> | undefined

export const useCategoryVisibility = () => {
  const state = (overrides ??= ref<Overrides>(readOverrides()))

  /** 切り替えていないカテゴリは、標準の3つか、イベントがあれば表示する */
  const isCategoryVisible = (category: EventCategoryType, count: number): boolean =>
    state.value?.[category] ?? (DEFAULT_VISIBLE.includes(category) || count > 0)

  const setCategoryVisible = (category: EventCategoryType, visible: boolean) => {
    state.value = { ...state.value, [category]: visible }
    try {
      localStorage.setItem(CATEGORY_VISIBILITY_STORAGE_KEY, JSON.stringify(state.value))
    } catch {
      // 保存できなくても、この画面の表示は切り替える
    }
  }

  return { isCategoryVisible, setCategoryVisible }
}
