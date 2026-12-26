<!-- src/editor/content/components/top/TopTagChips.vue -->
<!-- TOPページのアイテムに付けるタグ表示。行頭のアイコンがタグの有無を示す。押すとサイドバーの絞り込みにセット、選択中をもう一度押すと解除 -->
<template>
  <div class="flex flex-wrap items-center gap-1 pt-1">
    <!-- タグあり: 行頭アイコン + チップ -->
    <Tags v-if="tags.length > 0" class="w-3.5 h-3.5 shrink-0 opacity-50" aria-hidden="true" />
    <button
      v-for="tag in tags"
      :key="tag"
      type="button"
      class="badge badge-xs cursor-pointer"
      :class="selectedTag === tag ? 'badge-primary' : 'badge-ghost'"
      :title="selectedTag === tag ? t('navigation.tagFilter.clearTip') : tag"
      @click.stop="selectedTag === tag ? clearTag() : setTag(tag)"
    >
      {{ tag }}
    </button>
    <!-- タグなし: アイコンだけで示し、意味はツールチップで補う -->
    <span
      v-if="tags.length === 0"
      class="inline-flex items-center text-warning"
      role="img"
      :title="t('navigation.tagFilter.untagged')"
      :aria-label="t('navigation.tagFilter.untagged')"
    >
      <TagX class="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
    </span>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Tags, TagX } from '@lucide/vue'
  import { useTagFilter } from '@/editor/sidebar/composables/useTagFilter'

  defineProps<{
    tags: string[]
  }>()

  const { t } = useI18n()
  const { selectedTag, setTag, clearTag } = useTagFilter()
</script>
