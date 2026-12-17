<!-- src/console/log/GameLog/components/LogSortHeader.vue -->
<!-- ログ一覧の見出し: 押すと並べ替え。選んでいる項目には向き (昇順・降順) を出す -->
<template>
  <button type="button" class="inline-flex items-center gap-1 font-semibold" @click="emit('sort', sortKey)">
    {{ label }}
    <ArrowUp v-if="activeKey === sortKey && direction === 'asc'" class="h-3 w-3" aria-hidden="true" />
    <ArrowDown v-else-if="activeKey === sortKey" class="h-3 w-3" aria-hidden="true" />
  </button>
</template>

<script setup lang="ts">
  import { ArrowDown, ArrowUp } from '@lucide/vue'
  import type { LogSortKey, SortDirection } from '../scripts/gameLogView'

  defineProps<{
    sortKey: LogSortKey
    label: string
    activeKey: LogSortKey
    direction: SortDirection
  }>()

  const emit = defineEmits<{ sort: [key: LogSortKey] }>()
</script>
