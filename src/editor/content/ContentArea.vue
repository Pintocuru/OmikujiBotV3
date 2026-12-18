<!-- src/editor/content/ContentArea.vue -->
<template>
  <!-- 主題(カテゴリ)。見出しは NavigationBar が持つ。中の副題は SubSection / SubSectionHeader -->
  <div class="card space-y-2">
    <!-- データが0件のとき（Events / Assets）：新規作成を促す -->
    <NoParamsCard
      v-if="isEmpty"
      :key="selectedCategory"
      :iconName="currentContent.icon"
      :message="t('navigation.create.emptyMessage')"
      :sub="t('navigation.create.emptyHint')"
    />

    <template v-else>
      <!-- Events / Assets: 基本設定の概要と使用キャラクター、現在のアイテムと接続(親 → 自分 → 子) -->
      <template v-if="isCurrentDataCategory">
        <ContentSummary :key="selectedCategory" />
        <ContentConnections />
      </template>

      <component :is="currentContent.editor" :key="selectedCategory" v-bind="editorProps" />
    </template>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import NoParamsCard from '@/editor/parts/NoParamsCard.vue'
  import ContentConnections from './components/connections/ContentConnections.vue'
  import ContentSummary from './components/summary/ContentSummary.vue'

  const { t } = useI18n()
  const navigationStore = useNavigationStore()
  const { selectedCategory, isCurrentDataCategory, categoryArray } = storeToRefs(navigationStore)

  // 各種コンテンツ
  const currentContent = computed(() => categoryContentMap[selectedCategory.value])

  // Events / Assets のカテゴリでデータが1件もない
  const isEmpty = computed(() => isCurrentDataCategory.value && (categoryArray.value?.length ?? 0) === 0)
  // Events / Assets の ItemEditor には、セクションの内容を渡す
  const editorProps = computed(() => (currentContent.value.item ? { content: currentContent.value.item } : {}))
</script>
