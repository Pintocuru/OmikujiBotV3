<!-- src/editor/sidebar/TagFilterBar.vue -->
<!-- サイドバー上部のタグ絞り込み。全カテゴリ共通・1タグのみ・エディターを閉じると解除 -->
<template>
  <!-- タグが1つも使われていないデータでは、入口自体を出さない -->
  <div v-if="allTags.length > 0" class="px-3 pb-1">
    <div class="text-[10px] font-semibold tracking-wider opacity-50 select-none">
      {{ t('navigation.tagFilter.label') }}
    </div>

    <!-- 使用中タグ(使用回数の多い順)。選択中のチップをもう一度押すと解除 -->
    <div class="flex flex-wrap gap-1 pt-1">
      <button
        v-for="tag in allTags"
        :key="tag"
        type="button"
        class="btn btn-xs h-6 min-h-0 rounded-full border px-2 font-normal"
        :class="selectedTag === tag ? 'btn-primary' : 'btn-ghost border-base-content/20 opacity-70 hover:opacity-100'"
        :aria-pressed="selectedTag === tag"
        :title="selectedTag === tag ? t('navigation.tagFilter.clearTip') : tag"
        @click="selectedTag === tag ? clearTag() : setTag(tag)"
      >
        <span class="truncate max-w-32">{{ tag }}</span>
      </button>

      <!-- 付け忘れの点検用 -->
      <button
        type="button"
        class="btn btn-xs h-6 min-h-0 rounded-full border px-2 font-normal"
        :class="selectedTag === TAG_FILTER_NONE ? 'btn-primary' : 'btn-ghost border-base-content/20 opacity-70 hover:opacity-100'"
        :aria-pressed="selectedTag === TAG_FILTER_NONE"
        :title="t('navigation.tagFilter.untaggedTip')"
        @click="selectedTag === TAG_FILTER_NONE ? clearTag() : setTag(TAG_FILTER_NONE)"
      >
        <TagOff class="w-3 h-3 shrink-0" />
        <span>{{ t('navigation.tagFilter.untagged') }}</span>
      </button>
    </div>

    <!-- 該当件数(events + assets 全体) -->
    <div v-if="selectedTag !== null" class="pt-1 text-xs opacity-60">
      {{ t('navigation.tagFilter.count', { matched: matchedCount, total: totalCount }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { TagOff } from '@lucide/vue'
  import { useTagSuggestions } from '@/editor/stores/useTagSuggestions'
  import { useTagFilter, TAG_FILTER_NONE } from './composables/useTagFilter'

  const { t } = useI18n()

  const { allTags } = useTagSuggestions()
  const { selectedTag, totalCount, matchedCount, setTag, clearTag } = useTagFilter()
</script>
