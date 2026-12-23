// src/editor/stores/useNavigationStore.ts
import { ref, watch, computed } from 'vue'
import { defineStore, storeToRefs } from 'pinia'
import { CategoryType, eventCategory } from '@/types/OmikujiData/'
import { sortByOrder } from '@/editor/helpers/sortByOrder'
import { useGetEventData } from './useGetEventData'
import { useGetAssetData } from './useGetAssetData'
import { useOmikujiStore } from './useOmikujiStore'
import {
  backNavigationHistory,
  canMoveNavigationHistory,
  createNavigationHistory,
  forwardNavigationHistory,
  pushNavigationHistory,
  type NavigationLocation,
} from './navigationHistory'

// 選択用に正規化した最低限の形
type NavigableItem = { key: string; name?: string; isEnabled?: boolean; order?: number }

export const useNavigationStore = defineStore('navigation', () => {
  const { getEvents, hasEvent, getEventCount, isEventCategory } = useGetEventData()
  const { getAssets, hasAsset, isAssetCategory } = useGetAssetData()
  const { data } = storeToRefs(useOmikujiStore())

  // Events/Assets どちらかに属するカテゴリかどうか
  const isDataCategory = (category: CategoryType): boolean => isEventCategory(category) || isAssetCategory(category)

  // カテゴリの一覧を、key/order を持つ配列に正規化して返す(データカテゴリ以外は undefined)
  const buildNavigableItems = (category: CategoryType): NavigableItem[] | undefined => {
    // events の発動順は配列の並びが正(order プロパティでは並べ直さない)
    if (isEventCategory(category)) {
      return getEvents(category).map(({ id, name, isEnabled, order }) => ({ key: id, name, isEnabled, order }))
    }
    if (isAssetCategory(category)) {
      return sortByOrder(
        Object.values(getAssets(category)).map(({ key, name, isEnabled, order }) => ({ key, name, isEnabled, order }))
      )
    }
    return undefined
  }

  const firstItemKey = (category: CategoryType): string | null => buildNavigableItems(category)?.[0]?.key ?? null

  // イベントが1つもないデータ(UI設定だけの商品など)は、最初の表示をUI設定にする
  const initialLocation = (): NavigationLocation =>
    eventCategory.some((category) => getEventCount(category) > 0)
      ? { kind: 'top' }
      : { kind: 'category', category: 'ui', itemKey: null }

  /**
   * 状態
   */
  const isTopPage = ref(true)
  const selectedCategory = ref<CategoryType>('comments')
  const selectedItemKey = ref<string | null>(null)
  const activeSection = ref<string | null>(null)
  const scenarioStepToFocus = ref<{ scenarioKey: string; stepId: string } | null>(null)

  /**
   * 計算プロパティ
   */
  const isCurrentDataCategory = computed(() => isDataCategory(selectedCategory.value))

  const categoryArray = computed(() => buildNavigableItems(selectedCategory.value))

  // 選択されているアイテム(一覧用に正規化した形。書き込みは useSelectedRecord を使う)
  const selectedItem = computed(() => {
    if (!selectedItemKey.value || !categoryArray.value) return null
    return categoryArray.value.find((item) => item.key === selectedItemKey.value) ?? null
  })

  const currentLocation = computed<NavigationLocation>(() =>
    isTopPage.value
      ? { kind: 'top' }
      : { kind: 'category', category: selectedCategory.value, itemKey: selectedItemKey.value }
  )

  /**
   * 履歴(戻る・進む)
   */
  const history = ref(createNavigationHistory(currentLocation.value))

  const isValidLocation = (location: NavigationLocation): boolean => {
    if (location.kind === 'top' || location.itemKey === null) return true
    const { category, itemKey } = location
    if (isEventCategory(category)) return hasEvent(category, itemKey)
    if (isAssetCategory(category)) return hasAsset(category, itemKey)
    return true
  }

  const canGoBack = computed(() => canMoveNavigationHistory(history.value, -1, isValidLocation))
  const canGoForward = computed(() => canMoveNavigationHistory(history.value, 1, isValidLocation))

  // 履歴の指す場所を画面に反映する(履歴側は移動済みなので、下の watch では積まれない)
  const applyLocation = (location: NavigationLocation) => {
    if (location.kind === 'top') {
      isTopPage.value = true
      return
    }
    if (location.category !== selectedCategory.value) activeSection.value = null
    isTopPage.value = false
    selectedCategory.value = location.category
    selectedItemKey.value = location.itemKey
  }

  const goBack = () => {
    const result = backNavigationHistory(history.value, isValidLocation)
    history.value = result.history
    if (result.location) applyLocation(result.location)
  }

  const goForward = () => {
    const result = forwardNavigationHistory(history.value, isValidLocation)
    history.value = result.history
    if (result.location) applyLocation(result.location)
  }

  // 画面の場所が変わったら履歴に積む(同じ場所は積まれない)
  watch(currentLocation, (location) => {
    history.value = pushNavigationHistory(history.value, location)
  })

  // 表示中のレコードが無くなったら(置き換えマージなど)、そのカテゴリの先頭を選び直す
  watch(
    () => isValidLocation(currentLocation.value),
    (isValid) => {
      if (!isValid) selectedItemKey.value = firstItemKey(selectedCategory.value)
    }
  )

  // 最初の表示に戻し、前のデータの場所へ戻れないよう履歴をリセットする
  const resetNavigation = () => {
    const initial = initialLocation()
    isTopPage.value = initial.kind === 'top'
    selectedCategory.value = initial.kind === 'top' ? 'comments' : initial.category
    selectedItemKey.value = firstItemKey(selectedCategory.value)
    activeSection.value = null
    scenarioStepToFocus.value = null
    history.value = createNavigationHistory(currentLocation.value)
  }

  resetNavigation()
  // 別データを読み込んだとき(data の差し替え)
  watch(data, resetNavigation)

  /**
   * 操作
   */
  const showTopPage = () => {
    isTopPage.value = true
  }

  const selectCategory = (category?: CategoryType) => {
    const safeCategory = category ?? 'comments'
    isTopPage.value = false
    selectedCategory.value = safeCategory
    // 選択中のタブは、ContentArea 側で新しいカテゴリのタブに合わせ直す
    activeSection.value = null

    // データカテゴリは先頭のレコードを自動選択する
    selectedItemKey.value = firstItemKey(safeCategory)
  }

  const selectItem = (key: string | null, section?: string) => {
    // TOPページからレコードをクリックされた場合も ContentArea へ遷移させる
    isTopPage.value = false
    selectedItemKey.value = key
    if (section) activeSection.value = section
  }

  /** カテゴリとレコードを同時に選んで表示する(サイドバーの一覧のクリックなど。先頭への自動選択は行わない) */
  const openItem = (category: CategoryType, key: string | null, section?: string) => {
    isTopPage.value = false
    if (category !== selectedCategory.value) {
      selectedCategory.value = category
      // 選択中のタブは、ContentArea 側で新しいカテゴリのタブに合わせ直す
      activeSection.value = null
    }
    selectedItemKey.value = key
    if (section) activeSection.value = section
  }

  /** 演出一覧から指定ステップを開く */
  const focusScenarioStep = (scenarioKey: string, stepId: string) => {
    scenarioStepToFocus.value = { scenarioKey, stepId }
    openItem('scenarios', scenarioKey)
  }

  /** 次のアイテムを選ぶ(末尾なら1つ前、1件だけなら選択なし)。削除する前に呼ぶ */
  const selectNextItem = () => {
    if (!categoryArray.value || categoryArray.value.length === 0) {
      selectedItemKey.value = null
      return
    }

    const currentIndex = categoryArray.value.findIndex((item) => item.key === selectedItemKey.value)

    if (currentIndex === -1) {
      selectedItemKey.value = categoryArray.value[0].key
    } else if (currentIndex < categoryArray.value.length - 1) {
      selectedItemKey.value = categoryArray.value[currentIndex + 1].key
    } else if (categoryArray.value.length > 1) {
      selectedItemKey.value = categoryArray.value[currentIndex - 1].key
    } else {
      selectedItemKey.value = null
    }
  }

  return {
    isTopPage,
    isEventCategory,
    isAssetCategory,
    selectedCategory,
    selectedItemKey,
    activeSection,
    scenarioStepToFocus,
    focusScenarioStep,
    isCurrentDataCategory,
    categoryArray,
    selectedItem,
    isDataCategory,
    showTopPage,
    selectCategory,
    selectItem,
    openItem,
    selectNextItem,
    canGoBack,
    canGoForward,
    goBack,
    goForward,
  }
})
