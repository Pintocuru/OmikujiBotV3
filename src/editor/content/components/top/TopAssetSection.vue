<!-- src/editor/content/components/top/TopAssetSection.vue -->
<!-- TOPページ: assets の1カテゴリ分(mikuji / scenarios / placeholders)。普段は折りたたみ、タグの付け忘れ点検用 -->
<template>
  <section v-if="items.length > 0" class="card bg-base-200 p-4 space-y-2">
    <!-- 見出し(押すと開閉)。折りたたんだままでも件数とタグなし件数が分かる -->
    <!-- 中に はてなボタンを置くため、button ではなく div にする -->
    <div
      role="button"
      tabindex="0"
      class="flex w-full items-center gap-2 text-left cursor-pointer"
      :aria-expanded="expanded"
      @click="expanded = !expanded"
      @keydown.enter.self="expanded = !expanded"
      @keydown.space.self.prevent="expanded = !expanded"
    >
      <ChevronRight class="w-4 h-4 shrink-0 transition-transform" :class="{ 'rotate-90': expanded }" />
      <div class="min-w-0 flex-1">
        <TopCategoryHeader
          :icon="categoryContentMap[category].icon"
          :title="t(`categories.${category}.label`)"
          :description="t(`topPage.guide.${category}`)"
          :count="items.length"
          :help-topic="category"
        />
      </div>
      <span v-if="untaggedCount > 0" class="badge badge-warning badge-sm shrink-0">
        {{ t('topPage.untaggedCount', { count: untaggedCount }) }}
      </span>
    </div>

    <!-- 一覧(タグ絞り込み中は該当しないものを薄表示。操作は制限しない) -->
    <div v-if="expanded" class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-1.5">
      <div
        v-for="item in items"
        :key="item.key"
        class="group relative flex items-start gap-1 rounded-lg border border-base-300 bg-base-100 p-2 text-left hover:bg-primary hover:text-primary-content transition-colors min-w-0 cursor-pointer"
        :class="{ 'opacity-40': isDimmed(item) }"
        @click="goToItem(category, item.key)"
      >
        <div class="min-w-0 flex-1">
          <div class="text-base font-bold truncate">{{ item.name || item.key }}</div>
          <div v-if="item.description" class="text-xs text-base-content/60 group-hover:text-primary-content truncate">
            {{ item.description }}
          </div>
          <TopTagChips :tags="item.tags" />
        </div>
        <ItemMenu
          @edit="emit('edit', category, item.key)"
          @duplicate="duplicateAssetItem(category, item.key)"
          @remove="removeAssetItem(category, item.key, item.name)"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ChevronRight } from '@lucide/vue'
  import type { AssetCategoryType, CategoryType } from '@/types/OmikujiData'
  import type { BaseRecordType } from '@/types/core'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import { sortByOrder } from '@/editor/helpers/sortByOrder'
  import { useGetAssetData } from '@/editor/stores/useGetAssetData'
  import { useTagFilter } from '@/editor/sidebar/composables/useTagFilter'
  import TopCategoryHeader from '@/editor/parts/TopCategoryHeader.vue'
  import { useItemActions } from '@/editor/helpers/useItemActions'
  import ItemMenu from './ItemMenu.vue'
  import TopTagChips from './TopTagChips.vue'

  const props = defineProps<{
    category: Exclude<AssetCategoryType, 'characters'>
  }>()

  const emit = defineEmits<{
    edit: [category: CategoryType, key: string]
  }>()

  const { t } = useI18n()
  const { getAssets } = useGetAssetData()
  const { isDimmed } = useTagFilter()
  const { goToItem, duplicateAssetItem, removeAssetItem } = useItemActions()

  // 開閉は保存しない(毎回閉じた状態から始まる)
  const expanded = ref(false)

  // assets は order 昇順(サイドバーと同じ)
  const items = computed<BaseRecordType[]>(() => sortByOrder(Object.values(getAssets(props.category))))

  const untaggedCount = computed(() => items.value.filter((item) => item.tags.length === 0).length)
</script>
