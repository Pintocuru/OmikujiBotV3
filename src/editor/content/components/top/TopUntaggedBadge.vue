<!-- src/editor/content/components/top/TopUntaggedBadge.vue -->
<!-- TOPページ見出しの「タグなし件数」バッジ。アイコン+件数で示し、意味はツールチップで補う -->
<template>
  <span
    v-if="count > 0"
    class="badge badge-warning badge-sm shrink-0 gap-1"
    role="img"
    :title="t('topPage.untaggedCount', { count })"
    :aria-label="t('topPage.untaggedCount', { count })"
  >
    <TagX class="w-3.5 h-3.5" aria-hidden="true" />
    {{ count }}
  </span>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { TagX } from '@lucide/vue'

  defineProps<{
    /** タグが1つも付いていないアイテムの件数。0 のときは何も出さない */
    count: number
  }>()

  const { t } = useI18n()
</script>
