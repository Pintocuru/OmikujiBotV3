<!-- src/console/log/GameLog/components/UserStatsTable.vue -->
<template>
  <p v-if="rows.length === 0" class="py-8 text-center opacity-60">{{ t('gameLog.users.empty') }}</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-zebra table-sm">
      <thead>
        <tr>
          <th>{{ t('gameLog.users.columns.user') }}</th>
          <th class="text-right">{{ t('gameLog.users.columns.draws') }}</th>
          <th class="text-right">{{ t('gameLog.users.columns.totalPoints') }}</th>
          <th class="text-right">{{ t('gameLog.users.columns.bestScore') }}</th>
          <th class="text-right">{{ t('gameLog.users.columns.lastPlayedAt') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in rows" :key="row.userId">
          <td>
            <UserCell :src="row.profileImage" :name="row.userName" />
          </td>
          <td class="text-right font-mono">{{ formatNumber(row.totalDraws) }}</td>
          <td class="text-right font-mono">{{ formatNumber(row.totalPoints) }}</td>
          <!-- ログがないユーザーは '-' (0 を出さない) -->
          <td class="text-right font-mono">
            <template v-if="row.bestLabel === null">-</template>
            <template v-else>
              {{ row.bestLabel }}
              <span v-if="row.bestShowScore" class="ml-1 text-xs opacity-50">({{ formatNumber(row.bestScore) }})</span>
            </template>
          </td>
          <td class="text-right text-xs opacity-70">{{ formatDateTime(row.lastPlayedAt) }}</td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { GameStateType } from '@/types/api'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import { buildUserRows } from '../scripts/summarizeState'
  import type { BestOrder } from '../scripts/summarizeState'
  import UserCell from '@/console/common/components/UserCell.vue'

  const { t } = useI18n()
  const { formatDateTime, formatNumber } = useConsoleFormat()
  const props = defineProps<{ state: GameStateType; bestOrder: BestOrder }>()
  const rows = computed(() => buildUserRows(props.state, props.bestOrder))
</script>
