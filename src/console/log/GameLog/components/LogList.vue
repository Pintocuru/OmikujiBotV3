<!-- src/console/log/GameLog/components/LogList.vue -->
<!-- ログ一覧: 検索・表示項目・並べ替え (時刻・スコア・名前) つきの表 -->
<template>
  <p v-if="rows.length === 0" class="py-8 text-center opacity-60">{{ t('gameLog.logs.empty') }}</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-zebra table-sm">
      <thead>
        <tr>
          <th v-if="columns.time" class="w-24">
            <SortHeader
              sortKey="time"
              :label="columnLabel('logs', 'time', state)"
              v-bind="sortProps"
              @sort="emit('sort', $event)"
            />
          </th>
          <th v-if="columns.icon" class="w-10">{{ columnLabel('logs', 'icon', state) }}</th>
          <th>
            <SortHeader
              sortKey="name"
              :label="columnLabel('logs', 'user', state)"
              v-bind="sortProps"
              @sort="emit('sort', $event)"
            />
          </th>
          <th v-if="columns.item">{{ columnLabel('logs', 'item', state) }}</th>
          <th v-if="columns.score" class="text-right">
            <SortHeader
              sortKey="score"
              :label="columnLabel('logs', 'score', state)"
              v-bind="sortProps"
              @sort="emit('sort', $event)"
            />
          </th>
          <th v-if="columns.flag" class="text-center">{{ columnLabel('logs', 'flag', state) }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="row in shownRows" :key="row.logId">
          <td v-if="columns.time" class="font-mono text-xs opacity-60">{{ formatTime(row.createdAt) }}</td>
          <td v-if="columns.icon"><UserIcon :src="row.profileImage" :userName="row.userName" /></td>
          <td>{{ row.userName }}</td>
          <td v-if="columns.item" class="break-words">{{ row.item ?? '' }}</td>
          <td v-if="columns.score" class="text-right font-mono">{{ formatNumber(row.score) }}</td>
          <td v-if="columns.flag" class="text-center">{{ row.flag === undefined ? '-' : row.flag ? '✓' : '✗' }}</td>
        </tr>
      </tbody>
    </table>
    <div v-if="rows.length > shownRows.length" class="py-2 text-center">
      <button class="btn btn-ghost btn-sm" @click="shownCount += PAGE_SIZE">
        {{ t('gameLog.logs.more', { count: rows.length - shownRows.length }) }}
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed, ref, watch } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { GameStateType } from '@/types/api'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import { buildLogRows } from '../scripts/summarizeState'
  import { filterRankingRows, sortLogRows } from '../scripts/gameLogFilter'
  import { useGameLogColumnLabels } from '../composables/useGameLogColumnLabels'
  import type { GameLogColumnKey, LogSortKey, SortDirection } from '../scripts/gameLogView'
  import SortHeader from './LogSortHeader.vue'
  import UserIcon from '@/console/common/components/UserIcon.vue'

  const { t } = useI18n()
  const { formatNumber, formatTime } = useConsoleFormat()
  const { columnLabel } = useGameLogColumnLabels()
  const props = defineProps<{
    state: GameStateType
    query: string // 検索語 (ユーザー名・item)
    columns: Record<GameLogColumnKey<'logs'>, boolean>
    sortKey: LogSortKey
    sortDirection: SortDirection
  }>()
  // 件数 (絞り込み後 / 全件)、並べ替えの切り替え
  const emit = defineEmits<{ counts: [counts: { shown: number; total: number }]; sort: [key: LogSortKey] }>()

  const sortProps = computed(() => ({ activeKey: props.sortKey, direction: props.sortDirection }))

  const allRows = computed(() => buildLogRows(props.state))
  const rows = computed(() =>
    sortLogRows(filterRankingRows(allRows.value, props.query), props.sortKey, props.sortDirection)
  )
  watch([rows, allRows], () => emit('counts', { shown: rows.value.length, total: allRows.value.length }), {
    immediate: true,
  })

  // 記録が増えても重くならないよう、PAGE_SIZE 件ずつ表示する
  const PAGE_SIZE = 200
  const shownCount = ref(PAGE_SIZE)
  const shownRows = computed(() => rows.value.slice(0, shownCount.value))
</script>
