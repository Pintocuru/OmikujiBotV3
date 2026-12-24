<!-- src/editor/sidebar/categories/CategoryVisibilityPanel.vue -->
<!-- イベントカテゴリの表示/非表示の切り替え一覧 -->
<template>
  <ul class="mx-1 mb-1 rounded-lg bg-base-200 p-1">
    <li v-for="category in eventCategory" :key="category">
      <label class="flex items-center gap-2 px-2 py-1 cursor-pointer">
        <input
          type="checkbox"
          class="checkbox checkbox-xs checkbox-primary"
          :checked="isCategoryVisible(category, getEventCount(category))"
          @change="setCategoryVisible(category, ($event.target as HTMLInputElement).checked)"
        />
        <span class="text-xs truncate flex-1">{{ t(`categories.${category}.label`) }}</span>
        <span v-if="getEventCount(category) > 0" class="badge badge-xs shrink-0">{{ getEventCount(category) }}</span>
      </label>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { eventCategory } from '@/types/OmikujiData'
  import { useGetEventData } from '@/editor/stores/useGetEventData'
  import { useCategoryVisibility } from '../composables/useCategoryVisibility'

  const { t } = useI18n()
  const { getEventCount } = useGetEventData()
  const { isCategoryVisible, setCategoryVisible } = useCategoryVisibility()
</script>
