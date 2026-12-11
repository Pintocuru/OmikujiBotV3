<!-- src/console/common/components/ConnectionBadge.vue -->
<!-- 読み込みの状態 (読み込み中 / エラー) と、最後に読み込んだ時刻。サーバーへの接続状態は、ヘッダーの ServerStatus が表示する -->
<!-- エラーの内容は、StatusNotice が表示する -->
<template>
  <span v-if="status === 'loading'" class="loading loading-spinner loading-xs opacity-60" />
  <span v-else-if="status === 'error'" class="badge badge-error"><CircleAlert class="h-3.5 w-3.5" /></span>
  <span v-if="lastLoadedAt" class="hidden items-center gap-1 text-xs opacity-60 sm:inline-flex">
    <Clock class="h-3.5 w-3.5" aria-hidden="true" />
    {{ formatTime(lastLoadedAt) }}
  </span>
</template>

<script setup lang="ts">
  import { CircleAlert, Clock } from '@lucide/vue'
  import type { ConsoleStatus } from '@/console/types'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'

  defineProps<{ status: ConsoleStatus; lastLoadedAt: number }>()
  const { formatTime } = useConsoleFormat()
</script>
