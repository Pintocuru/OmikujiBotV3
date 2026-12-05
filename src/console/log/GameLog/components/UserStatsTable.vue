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
            <div class="flex items-center gap-2">
              <UserIcon :src="row.profileImage" :userName="row.userName" />
              <span>{{ row.userName }}</span>
            </div>
          </td>
          <td class="text-right font-mono">{{ formatNumber(row.totalDraws) }}</td>
          <td class="text-right font-mono">{{ formatNumber(row.totalPoints) }}</td>
          <td class="text-right font-mono">{{ formatNumber(row.bestScore) }}</td>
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
  import { formatDateTime, formatNumber } from '@/console/common/scripts/formatters'
  import { buildUserRows } from '../scripts/summarizeState'
  import UserIcon from '@/console/common/components/UserIcon.vue'

  const { t } = useI18n()
  const props = defineProps<{ state: GameStateType }>()
  const rows = computed(() => buildUserRows(props.state))
</script>
