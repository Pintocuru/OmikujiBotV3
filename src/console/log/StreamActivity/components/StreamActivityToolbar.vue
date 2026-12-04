<!-- src/console/log/StreamActivity/components/StreamActivityToolbar.vue -->
<!-- 活動の記録画面の上部: 更新状況・自動更新・更新ボタン (GameLogToolbar と同じ流儀) -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-3 px-4 pt-3">
    <span v-if="status === 'error'" class="badge badge-error">エラー</span>
    <span v-if="lastLoadedAt" class="hidden text-xs opacity-60 sm:inline">更新 {{ formatTime(lastLoadedAt) }}</span>
    <label class="label cursor-pointer gap-2 text-sm">
      <input
        :checked="autoRefresh"
        type="checkbox"
        class="toggle toggle-sm toggle-primary"
        @change="emit('update:autoRefresh', ($event.target as HTMLInputElement).checked)"
      />
      自動更新
    </label>
    <button class="btn btn-sm btn-neutral" @click="emit('refresh')">更新</button>
  </div>
</template>

<script setup lang="ts">
  import { formatTime } from '@/console/common/scripts/formatters'
  import type { ConsoleStatus } from '@/console/types'

  defineProps<{
    status: ConsoleStatus
    lastLoadedAt: number
    autoRefresh: boolean
  }>()

  const emit = defineEmits<{
    'update:autoRefresh': [value: boolean]
    refresh: []
  }>()
</script>
