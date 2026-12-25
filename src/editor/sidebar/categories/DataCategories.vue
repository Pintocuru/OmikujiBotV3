<!-- src/editor/sidebar/categories/DataCategories.vue -->
<!-- DataCategoryType（Events + Assets）を扱う。新規作成・プリセット・ドラッグ並び替えを持つ -->
<template>
  <div class="flex flex-col gap-0.5 px-2 pt-2">
    <!-- タグ絞り込み(全カテゴリ共通・1タグのみ) -->
    <TagFilterBar />

    <template v-for="(group, groupIndex) in dataCategoryGroups" :key="group.id">
      <!-- グループのサブラベル -->
      <div class="flex items-center justify-between px-3 pb-0.5" :class="groupIndex > 0 ? 'pt-3' : 'pt-1'">
        <span class="text-[10px] font-semibold tracking-wider opacity-50 select-none">
          {{ t(`navigation.groups.${group.id}`) }}
        </span>
        <button
          v-if="group.id === 'events'"
          type="button"
          class="btn btn-ghost btn-xs btn-square"
          :title="t('navigation.categoryVisibility.toggle')"
          :aria-label="t('navigation.categoryVisibility.toggle')"
          :aria-expanded="isPanelOpen"
          @click="isPanelOpen = !isPanelOpen"
        >
          <Eye class="w-3 h-3" />
        </button>
      </div>

      <CategoryVisibilityPanel v-if="group.id === 'events' && isPanelOpen" />

      <template v-for="key in shownKeys(group.keys)" :key="key">
        <CategoryButton
          :class="{ 'opacity-50': isHidden(key) }"
          :category="key"
          :icon="visibleCategories[key].icon"
          :count="getCategoryItemCount(key)"
          :isSelected="selectedCategory === key"
          @click="onCategoryClick(key, $event)"
          @secondary="openJsonEdit(key)"
        />

        <!-- レコード一覧（開いているときのみ。表示中のカテゴリとは独立して開閉する） -->
        <transition
          enter-active-class="transition-all duration-200 ease-out"
          leave-active-class="transition-all duration-150 ease-in"
          enter-from-class="opacity-0 max-h-0"
          enter-to-class="opacity-100 max-h-screen"
          leave-from-class="opacity-100 max-h-screen"
          leave-to-class="opacity-0 max-h-0"
        >
          <div v-if="isOpenCategory[key]">
            <!-- 新規作成ボタン + ドラッグ可能なレコードリスト（データが0件でも表示する） -->
            <RecordList
              :category="key"
              :modelValue="draggableItems[key] ?? noItems"
              @update:modelValue="setItems(key, $event)"
              @dragEnd="onDragEnd"
            />
          </div>
        </transition>
      </template>

      <!-- 非表示中のカテゴリがあるときの入口(全部非表示でも残る) -->
      <button
        v-if="group.id === 'events' && hiddenCategories.length > 0"
        type="button"
        class="btn btn-ghost btn-xs justify-start gap-2 px-3 font-normal opacity-60"
        :aria-expanded="isPanelOpen"
        @click="isPanelOpen = !isPanelOpen"
      >
        <EyeOff class="w-3 h-3 shrink-0" />
        <span class="truncate">
          {{ t('navigation.categoryVisibility.hidden', { count: hiddenCategories.length }) }}
          <template v-if="hiddenEventCount > 0">
            {{ t('navigation.categoryVisibility.hiddenEvents', { count: hiddenEventCount }) }}
          </template>
        </span>
      </button>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { Eye, EyeOff } from '@lucide/vue'
  import { DataCategoryType, eventCategory } from '@/types/OmikujiData/'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useCategoryVisibility } from '../composables/useCategoryVisibility'
  import CategoryVisibilityPanel from './CategoryVisibilityPanel.vue'
  import { DraggableSubItem } from '@/editor/types/apps'
  import { useCategoryUtils } from '../composables/useCategoryUtils'
  import { useCategoryOpen } from '../composables/useCategoryOpen'
  import { useSidebarDrag } from '../composables/useSidebarDrag'
  import CategoryButton from './CategoryButton.vue'
  import { useJsonEditEntry } from '@/editor/helpers/JsonEditor/useJsonEditEntry'
  import RecordList from '../records/RecordList.vue'
  import TagFilterBar from '../TagFilterBar.vue'

  const { t } = useI18n()

  const { getCategoryItemCount, visibleCategories, dataCategoryGroups } = useCategoryUtils()
  const { selectedCategory, isOpenCategory, navigateCategory } = useCategoryOpen()

  // イベントカテゴリの表示/非表示
  const { isTopPage } = storeToRefs(useNavigationStore())
  const { isEventCategory, getEventCount } = useGetEventData()
  const { isCategoryVisible } = useCategoryVisibility()
  const isPanelOpen = ref(false)

  const isHidden = (key: DataCategoryType) => isEventCategory(key) && !isCategoryVisible(key, getEventCount(key))
  const hiddenCategories = computed(() => eventCategory.filter(isHidden))
  const hiddenEventCount = computed(() => hiddenCategories.value.reduce((sum, key) => sum + getEventCount(key), 0))

  // 非表示でも、そのカテゴリを開いている間は薄く表示する(他の画面からのリンクで来た場合)
  const shownKeys = (keys: DataCategoryType[]) =>
    keys.filter((key) => !isHidden(key) || (!isTopPage.value && selectedCategory.value === key))

  // 隠しモード: 右クリック / Shift+クリックで、そのカテゴリのJSON直接編集を開く
  const { openJsonEdit } = useJsonEditEntry()
  const onCategoryClick = (key: DataCategoryType, event: MouseEvent) => {
    if (event.shiftKey) openJsonEdit(key)
    else navigateCategory(key)
  }

  // ドラッグ(常時有効)
  const { draggableItems, onDragEnd } = useSidebarDrag()

  // 一覧の v-model。テンプレート内で computed を毎回作らないよう、props と emit で受け渡す
  const noItems: DraggableSubItem[] = []
  const setItems = (key: DataCategoryType, items: DraggableSubItem[]) => {
    draggableItems.value[key] = items
  }
</script>
