<!-- src/editor/content/components/top/TopUntaggedBadge.vue -->
<!-- TOPページ見出しの「タグなし件数」バッジ。押すとタグなしの項目を選択した状態で選択モードに入る -->
<template>
  <button
    v-if="count > 0"
    type="button"
    class="badge badge-warning badge-sm shrink-0 gap-1 cursor-pointer"
    :title="t('topPage.bulkTag.selectUntaggedTip', { count })"
    :aria-label="t('topPage.bulkTag.selectUntaggedTip', { count })"
    @click.stop="emit('select')"
    @keydown.stop
  >
    <TagX class="w-3.5 h-3.5" aria-hidden="true" />
    {{ count }}
  </button>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { TagX } from '@lucide/vue'

  defineProps<{
    /** タグが1つも付いていないアイテムの件数。0 のときは何も出さない */
    count: number
  }>()

  const emit = defineEmits<{ select: [] }>()

  const { t } = useI18n()
</script>
