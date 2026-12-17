<!-- src/console/log/GameLog/components/UserStatsTable.vue -->
<template>
  <p v-if="rows.length === 0" class="py-8 text-center opacity-60">{{ t('gameLog.users.empty') }}</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-zebra table-sm">
      <thead>
        <tr>
          <th>{{ columnLabel('users', 'user', state) }}</th>
          <th v-if="columns.draws" class="text-right">{{ columnLabel('users', 'draws', state) }}</th>
          <th v-if="columns.totalPoints" class="text-right">{{ columnLabel('users', 'totalPoints', state) }}</th>
          <th v-if="columns.bestScore" class="text-right">{{ columnLabel('users', 'bestScore', state) }}</th>
          <th v-if="columns.lastPlayedAt" class="text-right">{{ columnLabel('users', 'lastPlayedAt', state) }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.userId">
          <td>
            <UserCell :src="row.profileImage" :name="row.userName" />
          </td>
          <td v-if="columns.draws" class="text-right font-mono">{{ formatNumber(row.totalDraws) }}</td>
          <td v-if="columns.totalPoints" class="text-right font-mono">{{ formatNumber(row.totalPoints) }}</td>
          <!-- ログがないユーザーは '-' (0 を出さない) -->
          <td v-if="columns.bestScore" class="text-right font-mono">
            <template v-if="row.bestLabel === null">-</template>
            <template v-else>
              {{ row.bestLabel }}
              <span v-if="row.bestShowScore" class="ml-1 text-xs opacity-50">({{ formatNumber(row.bestScore) }})</span>
            </template>
          </td>
          <td v-if="columns.lastPlayedAt" class="text-right text-xs opacity-70">
            {{ formatDateTime(row.lastPlayedAt) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import { computed, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { GameStateType } from '@/types/api'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import { buildUserRows } from '../scripts/summarizeState'
  import { filterUserRows } from '../scripts/gameLogFilter'
  import { useGameLogColumnLabels } from '../composables/useGameLogColumnLabels'
  import type { GameLogColumnKey } from '../scripts/gameLogView'
  import type { BestOrder } from '../scripts/summarizeState'
  import UserCell from '@/console/common/components/UserCell.vue'

  const { t } = useI18n()
  const { formatDateTime, formatNumber } = useConsoleFormat()
  const { columnLabel } = useGameLogColumnLabels()
  const props = defineProps<{
    state: GameStateType
    bestOrder: BestOrder
    query: string // 検索語 (ユーザー名・そのユーザーのログの item)
    columns: Record<GameLogColumnKey<'users'>, boolean>
  }>()
  // 件数 (絞り込み後 / 全件)
  const emit = defineEmits<{ counts: [counts: { shown: number; total: number }] }>()

  const allRows = computed(() => buildUserRows(props.state, props.bestOrder))
  const rows = computed(() => filterUserRows(allRows.value, props.state, props.query))
  watch([rows, allRows], () => emit('counts', { shown: rows.value.length, total: allRows.value.length }), {
    immediate: true,
  })
</script>
