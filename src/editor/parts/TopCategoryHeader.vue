<!-- src/editor/parts/TopCategoryHeader.vue -->
<!-- TOPページ各セクションの見出し(アイコン + タイトル + 件数 + [はてな]、下の行に説明) -->
<template>
  <div class="border-b pb-1">
    <div class="flex items-center gap-2">
      <component :is="resolveLucideIcon(icon)" class="h-6 w-6 shrink-0" />
      <span class="text-xl font-bold">{{ title }}</span>
      <span class="text-sm text-base-content/60">{{ t('topPage.count', { count }) }}</span>
      <slot name="help" />
    </div>
    <p v-if="description" class="text-sm text-base-content/60">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { resolveLucideIcon, type LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  defineProps<{
    icon: LucideIconName
    title: string
    /** カテゴリの説明(categories.<key>.description) */
    description?: string
    count: number
  }>()

  const { t } = useI18n()
</script>
