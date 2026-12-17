<!-- src/console/log/GameLog/components/LogList.vue -->
<template>
  <p v-if="rows.length === 0" class="py-8 text-center opacity-60">{{ t('gameLog.logs.empty') }}</p>
  <ul v-else class="flex flex-col divide-y divide-base-300">
    <li v-for="row in shownRows" :key="row.logId" class="flex items-baseline gap-3 py-1.5 text-sm">
      <span class="w-20 shrink-0 font-mono text-xs opacity-60">{{ formatTime(row.createdAt) }}</span>
      <UserIcon :src="row.profileImage" :userName="row.userName" class="self-center" />
      <span class="shrink-0">{{ row.userName }}</span>
      <span class="grow break-words">{{ row.label }}</span>
      <span v-if="row.showScore" class="font-mono text-xs opacity-50">({{ formatNumber(row.score) }})</span>
    </li>
    <li v-if="rows.length > shownRows.length" class="py-2 text-center">
      <button class="btn btn-ghost btn-sm" @click="shownCount += PAGE_SIZE">
        {{ t('gameLog.logs.more', { count: rows.length - shownRows.length }) }}
      </button>
    </li>
  </ul>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { GameStateType } from '@/types/api'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import { buildLogRows } from '../scripts/summarizeState'
  import UserIcon from '@/console/common/components/UserIcon.vue'

  const { t } = useI18n()
  const { formatNumber, formatTime } = useConsoleFormat()
  const props = defineProps<{ state: GameStateType }>()
  const rows = computed(() => buildLogRows(props.state))

  // 記録が増えても重くならないよう、新しい順に PAGE_SIZE 件ずつ表示する
  const PAGE_SIZE = 200
  const shownCount = ref(PAGE_SIZE)
  const shownRows = computed(() => rows.value.slice(0, shownCount.value))
</script>
