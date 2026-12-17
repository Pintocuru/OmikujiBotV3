// src/editor/stores/useNavigationStore.ts
import { ref, watch, computed, nextTick } from 'vue'
import { defineStore, storeToRefs } from 'pinia'
import { CategoryType, AssetCategoryType, eventCategory } from '@/types/OmikujiData/'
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
  sameNavigationLocation,
  type NavigationLocation,
} from './navigationHistory'

// 選択用に正規化した最低限の形
type NavigableItem = { key: string; name?: string; isEnabled?: boolean; order?: number }

export const useNavigationStore = defineStore('navigation', () => {
  const { getEvents, isEventCategory } = useGetEventData()
  const { getAssets, isAssetCategory } = useGetAssetData()
  const { data } = storeToRefs(useOmikujiStore())

  // イベントが1つもないデータ(UI設定だけの商品など)は、最初の表示をUI設定にする
  const initialLocation = (): NavigationLocation =>
    eventCategory.some((category) => data.value.events[category].length > 0)
      ? { kind: 'top' }
      : { kind: 'category', category: 'ui', itemKey: null }

  /**
   * 状態
   */
  const isTopPage = ref(initialLocation().kind === 'top')
  const selectedCategory = ref<CategoryType>(initialLocation().kind === 'top' ? 'comments' : 'ui')
  const selectedItemKey = ref<string | null>(null)
  const activeSection = ref<string | null>(null)

  /**
   * 計算プロパティ
   */

  // Events/Assets どちらかに属するカテゴリかどうか
  const isDataCategory = (category: CategoryType): boolean => isEventCategory(category) || isAssetCategory(category)

  const isCurrentDataCategory = computed(() => isDataCategory(selectedCategory.value))

  // 現在のカテゴリの一覧を、key/order を持つ配列に正規化して取得
  const categoryArray = computed<NavigableItem[] | undefined>(() => {
    const category = selectedCategory.value

    if (isEventCategory(category)) {
      // events の発動順は配列の並びが正(order プロパティでは並べ直さない)
      return [...getEvents(category)].map((item) => ({ ...item, key: item.id }))
    }

    if (isAssetCategory(category)) {
      return sortByOrder(Object.values(getAssets(category)))
    }

    return undefined
  })

  // 選択されているアイテムの詳細データ
  const selectedItem = computed(() => {
    if (!selectedItemKey.value || !categoryArray.value) return null
    return categoryArray.value.find((item) => item.key === selectedItemKey.value) ?? null
  })

  const currentLocation = computed<NavigationLocation>(() =>
    isTopPage.value
      ? { kind: 'top' }
      : { kind: 'category', category: selectedCategory.value, itemKey: selectedItemKey.value }
  )
  const history = ref(createNavigationHistory(initialLocation()))
  let applyingHistory = false
  let resettingHistory = false

  const isValidLocation = (location: NavigationLocation): boolean => {
    if (location.kind === 'top' || !isDataCategory(location.category)) return true
    if (location.itemKey === null) return true
    return isEventCategory(location.category)
      ? getEvents(location.category).some((item) => item.id === location.itemKey)
      : location.itemKey in getAssets(location.category as AssetCategoryType)
  }

  const canGoBack = computed(() => canMoveNavigationHistory(history.value, -1, isValidLocation))
  const canGoForward = computed(() => canMoveNavigationHistory(history.value, 1, isValidLocation))

  const applyLocation = (location: NavigationLocation) => {
    applyingHistory = true
    if (location.kind === 'top') {
      isTopPage.value = true
    } else {
      if (location.category !== selectedCategory.value) activeSection.value = null
      isTopPage.value = false
      selectedCategory.value = location.category
      selectedItemKey.value = location.itemKey
    }
    void nextTick(() => {
      applyingHistory = false
    })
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

  watch(currentLocation, (location) => {
    if (applyingHistory) return
    if (resettingHistory) {
      history.value = createNavigationHistory(location)
      return
    }
    if (!sameNavigationLocation(history.value.entries[history.value.index], location)) {
      history.value = pushNavigationHistory(history.value, location)
    }
  })

  // 別データを読み込んだら、最初の表示に戻し、前のデータの場所へ戻れないよう履歴をリセットする
  watch(data, () => {
    resettingHistory = true
    const location = initialLocation()
    if (location.kind === 'top') {
      isTopPage.value = true
      selectedCategory.value = 'comments'
      selectedItemKey.value = null
    } else {
      isTopPage.value = false
      selectedCategory.value = location.category
      selectedItemKey.value = null
    }
    activeSection.value = null
    history.value = createNavigationHistory(location)
    void nextTick(() => {
      resettingHistory = false
      history.value = createNavigationHistory(currentLocation.value)
    })
  })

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

    if (!isDataCategory(safeCategory)) {
      selectedItemKey.value = null
      return
    }

    // categoryArray は selectedCategory 変更後の値を computed 経由で取り直す必要があるため、
    // ここでは直接算出する
    const list = isEventCategory(safeCategory)
      ? [...getEvents(safeCategory)].map((item) => ({ key: item.id, order: item.order }))
      : Object.values(getAssets(safeCategory as AssetCategoryType))

    const firstItem = sortByOrder(list)[0]
    selectedItemKey.value = firstItem?.key ?? null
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

  const clearSelection = () => {
    selectedItemKey.value = null
  }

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

  watch(
    () => getEvents('comments'),
    (arr) => {
      if (arr.length > 0 && selectedItemKey.value === null && selectedCategory.value === 'comments') {
        selectedItemKey.value = arr[0].id
      }
    },
    { immediate: true }
  )

  return {
    isTopPage,
    isEventCategory,
    isAssetCategory,
    selectedCategory,
    selectedItemKey,
    activeSection,
    isCurrentDataCategory,
    categoryArray,
    selectedItem,
    isDataCategory,
    showTopPage,
    selectCategory,
    selectItem,
    openItem,
    clearSelection,
    selectNextItem,
    canGoBack,
    canGoForward,
    goBack,
    goForward,
  }
})
