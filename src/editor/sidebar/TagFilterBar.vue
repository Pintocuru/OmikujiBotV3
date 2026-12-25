<!-- src/editor/sidebar/TagFilterBar.vue -->
<!-- サイドバー上部のタグ絞り込み。全カテゴリ共通・1タグのみ・エディターを閉じると解除 -->
<template>
  <!-- タグが1つも使われていないデータでは、入口自体を出さない -->
  <div v-if="allTags.length > 0" class="px-3 pb-1">
    <div class="text-xs font-semibold tracking-wider opacity-50 select-none">
      {{ t('navigation.tagFilter.label') }}
    </div>

    <!--
      使用中タグ(使用回数の多い順)。タグが増えてもサイドバーを埋めないよう、
      普段は上位だけ表示し、残りは「+N」で展開する。選択中のチップをもう一度押すと解除
    -->
    <div class="flex flex-wrap gap-1 pt-1" :class="expanded ? 'max-h-40 overflow-y-auto' : ''">
      <button
        v-for="tag in visibleTags"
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

      <!-- 残りのタグの展開 / 折りたたみ -->
      <button
        v-if="hiddenCount > 0 || expanded"
        type="button"
        class="btn btn-xs btn-ghost h-6 min-h-0 rounded-full border border-dashed border-base-content/30 px-2 font-normal opacity-70 hover:opacity-100"
        :aria-expanded="expanded"
        :title="expanded ? t('navigation.tagFilter.collapseTip') : t('navigation.tagFilter.expandTip')"
        @click="expanded = !expanded"
      >
        {{ expanded ? t('navigation.tagFilter.collapse') : `+${hiddenCount}` }}
      </button>
    </div>

    <!-- 該当件数(events + assets 全体) -->
    <div v-if="selectedTag !== null" class="pt-1 text-xs opacity-60">
      {{ t('navigation.tagFilter.count', { matched: matchedCount, total: totalCount }) }}
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { useTagSuggestions } from '@/editor/stores/useTagSuggestions'
  import { useTagFilter } from './composables/useTagFilter'

  const { t } = useI18n()

  const { allTags } = useTagSuggestions()
  const { selectedTag, totalCount, matchedCount, setTag, clearTag } = useTagFilter()

  /** 折りたたみ時に常時表示するタグ数(使用回数の多い順) */
  const VISIBLE_LIMIT = 5

  const expanded = ref(false)

  /**
   * 表示するタグ。折りたたみ時は上位 VISIBLE_LIMIT 件だけだが、
   * 選択中のタグが上位に入っていない場合は、解除できるよう末尾に含める
   */
  const visibleTags = computed<string[]>(() => {
    if (expanded.value) return allTags.value
    const top = allTags.value.slice(0, VISIBLE_LIMIT)
    if (selectedTag.value !== null && !top.includes(selectedTag.value) && allTags.value.includes(selectedTag.value)) {
      return [...top, selectedTag.value]
    }
    return top
  })

  /** 折りたたみ時に隠れているタグ数 */
  const hiddenCount = computed(() => Math.max(0, allTags.value.length - visibleTags.value.length))
</script>
