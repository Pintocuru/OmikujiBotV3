<!-- src/console/control/UsersConsole/components/UsersToolbar.vue -->
<!-- ツールバー: 読み込みの状態・自動更新・更新ボタン -->
<template>
  <div class="flex flex-wrap items-center justify-end gap-3 px-4 pt-3">
    <ConnectionBadge :status="status" :lastLoadedAt="lastLoadedAt" />
    <label class="label cursor-pointer gap-2 text-sm" :title="usersMessages.toolbar.autoRefresh">
      <Timer class="h-4 w-4" aria-hidden="true" />
      <input
        v-model="autoRefresh"
        type="checkbox"
        class="toggle toggle-sm toggle-primary"
        :aria-label="usersMessages.toolbar.autoRefresh"
      />
    </label>
    <button
      class="btn btn-sm btn-neutral btn-square"
      :aria-label="usersMessages.toolbar.refresh"
      :title="usersMessages.toolbar.refresh"
      @click="emit('refresh')"
    >
      <RefreshCw class="h-4 w-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { RefreshCw, Timer } from '@lucide/vue'
  import type { ConsoleStatus } from '@/console/types'
  import { usersMessages } from '../maps/UsersMessageMap'
  import ConnectionBadge from './ConnectionBadge.vue'

  defineProps<{ status: ConsoleStatus; lastLoadedAt: number }>()
  const autoRefresh = defineModel<boolean>('autoRefresh', { required: true })
  const emit = defineEmits<{ refresh: [] }>()
</script>
