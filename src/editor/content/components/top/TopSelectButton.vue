<!-- src/editor/content/components/top/TopSelectButton.vue -->
<!-- TOPページ見出しの選択モード開始 / 終了ボタン -->
<template>
  <button
    type="button"
    class="btn btn-xs shrink-0 gap-1"
    :class="isSelecting(category) ? 'btn-primary' : 'btn-ghost'"
    :aria-pressed="isSelecting(category)"
    @click.stop="isSelecting(category) ? exit() : onStart()"
    @keydown.stop
  >
    <ListChecks class="w-3.5 h-3.5" aria-hidden="true" />
    {{ isSelecting(category) ? t('topPage.bulkTag.exit') : t('topPage.bulkTag.select') }}
  </button>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ListChecks } from '@lucide/vue'
  import type { TagTargetCategory } from '@/editor/stores/composables/useBulkTags'
  import { useTopSelection } from './useTopSelection'

  const props = defineProps<{ category: TagTargetCategory }>()
  const emit = defineEmits<{ start: [] }>()

  const { t } = useI18n()
  const { isSelecting, start, exit } = useTopSelection()

  const onStart = () => {
    start(props.category)
    emit('start')
  }
</script>
