<!-- src/editor/sidebar/categories/SettingsCategories.vue -->
<!-- SettingsCategoryType（jsonMerge / ui / dataPacks / appInfo）を扱う。データ系と違い、レコード一覧・新規作成・ドラッグは持たない(jsonMerge の一覧は編集画面の中) -->
<template>
  <div class="flex flex-col gap-0.5 px-2 pb-2 flex-1">
    <template v-for="group in settingsCategoryGroups" :key="group.id">
      <!-- データ系との境目 -->
      <div class="px-3 pt-3 pb-0.5 text-[10px] font-semibold tracking-wider opacity-50 select-none">
        {{ t(`navigation.groups.${group.id}`) }}
      </div>

      <template v-for="key in group.keys" :key="key">
        <CategoryButton
          :category="key"
          :icon="visibleCategories[key].icon"
          :count="getCategoryItemCount(key)"
          :isSelected="selectedCategory === key"
          @click="navigateCategory(key)"
        />
      </template>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useCategoryUtils } from '../composables/useCategoryUtils'
  import { useCategoryOpen } from '../composables/useCategoryOpen'
  import CategoryButton from './CategoryButton.vue'

  const { t } = useI18n()

  const { getCategoryItemCount, visibleCategories, settingsCategoryGroups } = useCategoryUtils()
  const { selectedCategory, navigateCategory } = useCategoryOpen()
</script>
