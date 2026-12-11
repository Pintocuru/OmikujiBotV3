<!-- src/console/log/GameLog/components/RankingTable.vue -->
<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-4">
      <div class="join">
        <button
          v-for="(name, key) in sortOrders"
          :key="key"
          class="btn btn-sm join-item"
          :class="{ 'btn-primary': sortOrder === key }"
          @click="setSort(key)"
        >
          {{ name }}
        </button>
      </div>
      <label class="label cursor-pointer gap-2 text-sm">
        <input v-model="unique" type="checkbox" class="toggle toggle-sm toggle-primary" />
        {{ t('gameLog.ranking.unique') }}
      </label>
      <label class="label gap-2 text-sm">
        {{ t('gameLog.ranking.limit') }}
        <input v-model.number.lazy="limit" type="number" min="1" max="200" class="input input-sm input-bordered w-20" />
      </label>
    </div>

    <p v-if="rows.length === 0" class="py-8 text-center opacity-60">{{ t('gameLog.ranking.empty') }}</p>
    <div v-else class="overflow-x-auto">
      <table class="table table-zebra table-sm">
        <thead>
          <tr>
            <th class="w-16">{{ t('gameLog.ranking.columns.rank') }}</th>
            <th>{{ t('gameLog.ranking.columns.user') }}</th>
            <th class="text-right">{{ t('gameLog.ranking.columns.score') }}</th>
            <th class="text-right">{{ t('gameLog.ranking.columns.createdAt') }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.logId">
            <td class="font-mono">{{ rankLabel(row.rank) }}</td>
            <td>
              <UserCell :src="row.profileImage" :name="row.userName" />
            </td>
            <td class="text-right font-mono">
              {{ row.label }}
              <span v-if="row.showScore" class="ml-1 text-xs opacity-50">({{ formatNumber(row.score) }})</span>
            </td>
            <td class="text-right text-xs opacity-70">{{ formatDateTime(row.createdAt) }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { GameStateType } from '@/types/api'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import { buildRanking } from '../scripts/summarizeState'
  import type { BestOrder } from '../scripts/summarizeState'
  import type { RankingSortOrder } from '@/console/types'
  import UserCell from '@/console/common/components/UserCell.vue'

  const { t } = useI18n()
  const { formatDateTime, formatNumber } = useConsoleFormat()
  const props = defineProps<{ state: GameStateType }>()

  // 自己ベストの基準 (高い順 / 低い順) は親 (GameLogBody) と共有する
  const bestOrder = defineModel<BestOrder>({ default: 'high' })

  const sortOrders = computed<Record<RankingSortOrder, string>>(() => ({
    high: t('gameLog.ranking.sort.high'),
    low: t('gameLog.ranking.sort.low'),
    new: t('gameLog.ranking.sort.new'),
  }))
  // 初期の並び順は、保存されている基準に合わせる
  const sortOrder = ref<RankingSortOrder>(bestOrder.value)
  const setSort = (key: RankingSortOrder) => {
    sortOrder.value = key
    // 「新しい順」は基準を変えない
    if (key === 'high' || key === 'low') bestOrder.value = key
  }
  const unique = ref(true)
  const limit = ref(20)

  const rows = computed(() =>
    buildRanking(props.state, {
      sortOrder: sortOrder.value,
      unique: unique.value,
      limit: Math.min(Math.max(Number(limit.value) || 1, 1), 200),
    })
  )

  // 「新しい順」は順位ではないので、メダルは付けない
  const MEDALS = ['🥇', '🥈', '🥉']
  const rankLabel = (rank: number) => (sortOrder.value !== 'new' && MEDALS[rank - 1]) || String(rank)
</script>
