<!-- src/editor/content/TopPage.vue -->
<!-- TOPページの殻。各セクションは top/ 配下、共通の操作は helpers/useItemActions に分けている -->
<template>
  <div class="space-y-4">
    <!-- 全体の説明(初めて開いた人向け) -->
    <section class="card bg-base-200 p-4 text-sm">
      <div class="flex items-center gap-1">
        <p>{{ t('topPage.intro.summary') }}</p>
        <TopGuideHelp topic="overview" />
      </div>
      <p class="font-bold">{{ t('topPage.intro.flow') }}</p>
      <p class="text-base-content/60">{{ t('topPage.intro.direct') }}</p>
    </section>

    <!-- jsonMerge -->
    <section v-if="isDev && jsonMergeItems.length > 0" class="card bg-base-200 p-4 space-y-1.5">
      <TopCategoryHeader
        :icon="categoryContentMap.jsonMerge.icon"
        :title="t('categories.jsonMerge.label')"
        :description="t('categories.jsonMerge.description')"
        :count="jsonMergeItems.length"
      />
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
        <button
          v-for="item in jsonMergeItems"
          :key="item.key"
          type="button"
          class="flex items-center gap-2 rounded-lg bg-warning/20 px-3 py-2 text-left hover:bg-warning hover:text-warning-content transition-colors min-w-0 cursor-pointer"
          @click="goToJsonMerge"
        >
          <div class="min-w-0">
            <div class="text-lg font-bold truncate">{{ item.name || item.sourceFile }}</div>
            <div class="text-xs opacity-70 truncate">{{ item.sourceFile }}</div>
          </div>
        </button>
      </div>
    </section>

    <!-- events(まとめて1つのカード) -->
    <div v-if="visibleEventCategories.length > 0" class="card bg-base-200 p-4 space-y-4">
      <TopEventSection
        v-for="category in visibleEventCategories"
        :key="category"
        :category="category"
        @edit="openEdit"
      />
    </div>

    <!-- ui / character(それぞれ別カード) -->
    <TopUiSection />
    <TopCharacterSection @edit="openEdit" />

    <!-- mikuji / scenarios / placeholders(各カード、普段は折りたたみ) -->
    <TopAssetSection category="mikuji" @edit="openEdit" />
    <TopAssetSection category="scenarios" @edit="openEdit" />
    <TopAssetSection category="placeholders" @edit="openEdit" />

    <!-- 基本設定の編集ダイアログ(対象アイテムを一時選択して開く) -->
    <ItemEditDialog v-model:open="editOpen" />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { storeToRefs } from 'pinia'
  import { eventCategory, type CategoryType } from '@/types/OmikujiData'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useCategoryVisibility } from '@/editor/sidebar/composables/useCategoryVisibility'
  import { isDev } from '@/common/AppEnv'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useI18n } from 'vue-i18n'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import TopCategoryHeader from '@/editor/parts/TopCategoryHeader.vue'
  import ItemEditDialog from './components/summary/ItemEditDialog.vue'
  import TopGuideHelp from './components/top/TopGuideHelp.vue'
  import TopUiSection from './components/top/TopUiSection.vue'
  import TopCharacterSection from './components/top/TopCharacterSection.vue'
  import TopEventSection from './components/top/TopEventSection.vue'
  import TopAssetSection from './components/top/TopAssetSection.vue'

  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { getEventCount } = useGetEventData()
  const { t } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const navigationStore = useNavigationStore()
  const jsonMergeItems = computed(() => data.value.jsonMerge)
  const goToJsonMerge = () => navigationStore.selectCategory('jsonMerge')

  const { isCategoryVisible } = useCategoryVisibility()
  const visibleEventCategories = computed(() =>
    eventCategory.filter((category) => {
      const count = getEventCount(category)
      return count > 0 && isCategoryVisible(category, count)
    })
  )

  // 編集(ItemEditDialog):対象を一時選択してから開く(TOPページからは移動しない)
  const editOpen = ref(false)
  const openEdit = (category: CategoryType, key: string) => {
    selectedCategory.value = category
    selectedItemKey.value = key
    editOpen.value = true
  }
</script>
