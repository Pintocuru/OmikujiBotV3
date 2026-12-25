<!-- src/editor/content/components/top/TopTagChips.vue -->
<!-- TOPページのアイテムに付けるタグ表示。押すとサイドバーの絞り込みにセット、選択中をもう一度押すと解除 -->
<template>
  <div class="flex flex-wrap gap-1 pt-1">
    <button
      v-for="tag in tags"
      :key="tag"
      type="button"
      class="badge badge-sm cursor-pointer"
      :class="selectedTag === tag ? 'badge-primary' : 'badge-outline'"
      :title="selectedTag === tag ? t('navigation.tagFilter.clearTip') : tag"
      @click.stop="selectedTag === tag ? clearTag() : setTag(tag)"
    >
      {{ tag }}
    </button>
    <span v-if="tags.length === 0" class="badge badge-sm badge-ghost opacity-60">
      {{ t('navigation.tagFilter.untagged') }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { useTagFilter } from '@/editor/sidebar/composables/useTagFilter'

  defineProps<{
    tags: string[]
  }>()

  const { t } = useI18n()
  const { selectedTag, setTag, clearTag } = useTagFilter()
</script>
