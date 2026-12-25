<!-- src/editor/parts/TopCategoryHeader.vue -->
<!-- TOPページ各セクションの見出し(アイコン + タイトル + 件数 + [はてな]、下の行に説明) -->
<template>
  <div class="border-b pb-1">
    <div class="flex items-center gap-2">
      <component :is="resolveLucideIcon(icon)" class="h-6 w-6 shrink-0" />
      <span class="text-xl font-bold">{{ title }}</span>
      <span class="text-sm text-base-content/60">{{ t('topPage.count', { count }) }}</span>
      <!-- 見出しが開閉ボタンを兼ねる場合があるので、操作を親へ伝えない -->
      <span v-if="helpTopic" @click.stop @keydown.stop>
        <TopGuideHelp :topic="helpTopic" />
      </span>
    </div>
    <p v-if="description" class="text-sm text-base-content/60">{{ description }}</p>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import TopGuideHelp, { type TopGuideTopic } from '@/editor/content/components/top/TopGuideHelp.vue'
  import { resolveLucideIcon, type LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  defineProps<{
    icon: LucideIconName
    title: string
    /** カテゴリの説明(categories.<key>.description) */
    description?: string
    count: number
    /** はてなボタンで開く詳しい説明(省略時はボタンなし) */
    helpTopic?: TopGuideTopic
  }>()

  const { t } = useI18n()
</script>
