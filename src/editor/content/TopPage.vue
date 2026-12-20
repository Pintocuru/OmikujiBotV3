<!-- src/editor/content/TopPage.vue -->
<!-- TOPページの殻。各セクションは top/ 配下、共通の操作は helpers/useItemActions に分けている -->
<template>
  <div class="card bg-base-200 p-4">
    <div class="space-y-4">
      <!-- jsonMerge: 取り込み忘れに気づけるよう、開発版ではアイテムより上に常に出す -->
      <section v-if="isDev && jsonMergeItems.length > 0" class="space-y-1.5">
        <TopCategoryHeader
          :icon="categoryContentMap.jsonMerge.icon"
          :title="t('categories.jsonMerge.label')"
          :description="t('categories.jsonMerge.description')"
          :count="jsonMergeItems.length"
        />
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1.5">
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

      <TopUiSection />
      <TopCharacterSection @edit="openEdit" />
      <!-- events: 0件のカテゴリは表示しない -->
      <TopEventSection
        v-for="category in visibleEventCategories"
        :key="category"
        :category="category"
        @edit="openEdit"
      />
    </div>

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
  import { isDev } from '@/common/AppEnv'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useI18n } from 'vue-i18n'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import TopCategoryHeader from '@/editor/parts/TopCategoryHeader.vue'
  import ItemEditDialog from './components/summary/ItemEditDialog.vue'
  import TopUiSection from './components/top/TopUiSection.vue'
  import TopCharacterSection from './components/top/TopCharacterSection.vue'
  import TopEventSection from './components/top/TopEventSection.vue'

  const { selectedCategory, selectedItemKey } = storeToRefs(useNavigationStore())
  const { getEventCount } = useGetEventData()
  const { t } = useI18n()
  const { data } = storeToRefs(useOmikujiStore())
  const navigationStore = useNavigationStore()
  const jsonMergeItems = computed(() => data.value.jsonMerge)
  const goToJsonMerge = () => navigationStore.selectCategory('jsonMerge')

  const visibleEventCategories = computed(() => eventCategory.filter((category) => getEventCount(category) > 0))

  // 編集(ItemEditDialog):対象を一時選択してから開く(TOPページからは移動しない)
  const editOpen = ref(false)
  const openEdit = (category: CategoryType, key: string) => {
    selectedCategory.value = category
    selectedItemKey.value = key
    editOpen.value = true
  }
</script>
