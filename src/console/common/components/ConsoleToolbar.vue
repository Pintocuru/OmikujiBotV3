<!-- src/console/common/components/ConsoleToolbar.vue -->
<!-- 各画面の上部のツールバー: 配信状態 (ON AIR)・読み込みの状態・自動更新・更新ボタン。画面ごとの操作は default スロットに入れる (開発用のボタンなど) -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-3 px-4 pt-3">
    <div class="mr-auto flex min-w-0 items-center gap-2 text-sm" :title="streamTitle">
      <span v-if="isLive" class="badge badge-error gap-1.5 whitespace-nowrap">
        <span class="inline-block h-2 w-2 animate-pulse rounded-full bg-current" aria-hidden="true" />
        {{ t('common.toolbar.onAir') }}
      </span>
      <span v-else class="badge badge-ghost whitespace-nowrap opacity-70">{{ t('common.toolbar.offAir') }}</span>
      <template v-if="primary">
        <a
          v-if="primary.url"
          :href="primary.url"
          target="_blank"
          rel="noopener noreferrer"
          class="max-w-64 truncate font-medium hover:underline"
        >
          {{ primary.title }}
        </a>
        <span v-else-if="primary.title" class="max-w-64 truncate font-medium">{{ primary.title }}</span>
        <span v-if="elapsed" class="tabular-nums opacity-70">{{ elapsed }}</span>
        <span v-if="viewers" class="inline-flex items-center gap-1 tabular-nums opacity-70">
          <Eye class="h-4 w-4" aria-hidden="true" />
          {{ viewers }}
        </span>
        <span v-if="likes" class="inline-flex items-center gap-1 tabular-nums opacity-70">
          <ThumbsUp class="h-4 w-4" aria-hidden="true" />
          {{ likes }}
        </span>
      </template>
    </div>
    <slot />
    <ConnectionBadge :status="status" :lastLoadedAt="lastLoadedAt" />
    <label class="label cursor-pointer gap-2 text-sm" :title="t('common.toolbar.autoRefresh')">
      <Timer class="h-4 w-4" aria-hidden="true" />
      <input
        v-model="autoRefresh"
        type="checkbox"
        class="toggle toggle-sm toggle-primary"
        :aria-label="t('common.toolbar.autoRefresh')"
      />
    </label>
    <button
      class="btn btn-sm btn-neutral btn-square"
      :aria-label="t('common.toolbar.refresh')"
      :title="t('common.toolbar.refresh')"
      @click="emit('refresh')"
    >
      <RefreshCw class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Eye, RefreshCw, ThumbsUp, Timer } from '@lucide/vue'
  import type { ConsoleStatus } from '@/console/types'
  import ConnectionBadge from './ConnectionBadge.vue'
  import { useStreamMeta } from '../composables/useStreamMeta'
  import { formatCount, formatElapsed, startTimeMsOf } from '../scripts/streamMeta'

  const { t } = useI18n()

  defineProps<{ status: ConsoleStatus; lastLoadedAt: number }>()
  const autoRefresh = defineModel<boolean>('autoRefresh', { required: true })
  const emit = defineEmits<{ refresh: [] }>()

  const { primary, isLive, otherLiveTitles } = useStreamMeta()

  const now = ref(Date.now())
  let timer: ReturnType<typeof setInterval> | null = null
  onMounted(() => {
    timer = setInterval(() => {
      now.value = Date.now()
    }, 1000)
  })
  onBeforeUnmount(() => {
    if (timer) clearInterval(timer)
  })

  const elapsed = computed(() => (primary.value ? formatElapsed(startTimeMsOf(primary.value), now.value) : ''))
  const viewers = computed(() => (primary.value ? formatCount(primary.value.viewer) : ''))
  const likes = computed(() => (primary.value ? formatCount(primary.value.totalLikeCount) : ''))
  const streamTitle = computed(() => {
    const parts = [primary.value?.title, ...otherLiveTitles.value].filter(Boolean)
    return parts.length > 0 ? parts.join('\n') : undefined
  })
</script>
