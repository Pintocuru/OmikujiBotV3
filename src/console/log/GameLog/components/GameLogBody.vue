<!-- src/console/log/GameLog/components/GameLogBody.vue -->
<!-- ゲームの記録画面の本体: 左 (カレンダー / その日の配信一覧 / eventKey の選択)、右 (ランキング・ユーザー別・ログの表示) -->
<template>
  <main class="mx-auto grid w-full max-w-6xl gap-4 p-4 md:grid-cols-[18rem_minmax(0,1fr)]">
    <aside class="flex min-w-0 flex-col gap-4">
      <RecordCalendar :recordDates="streamDates" :selectedDate="selectedDate" @select="emit('selectDate', $event)" />
      <StreamList
        :streams="streams"
        :selectedStreamId="selectedStreamId"
        @select="emit('selectStream', $event)"
        @remove="emit('removeStream', $event)"
      />
      <!-- 選択中の配信の eventKey -->
      <div v-if="selectedStreamId && eventKeys.length > 0" class="flex flex-col gap-2">
        <span class="text-sm opacity-60">{{ t('gameLog.body.event') }}</span>
        <div class="flex flex-wrap items-center gap-2">
          <button
            v-for="key in eventKeys"
            :key="key"
            class="btn btn-sm"
            :class="key === selectedEventKey ? 'btn-primary' : 'btn-outline'"
            @click="emit('selectEventKey', key)"
          >
            {{ eventLabelOf(file?.states[key], key) }}
            <span class="badge badge-sm">{{ file?.states[key]?.logs.length ?? 0 }}</span>
          </button>
        </div>
      </div>
    </aside>

    <section class="flex min-w-0 flex-col gap-3">
      <p v-if="fileLoading || status === 'loading'" class="py-8 text-center opacity-60">
        {{ t('gameLog.body.loading') }}
      </p>
      <p v-else-if="!selectedStreamId" class="py-8 text-center opacity-60">
        {{ t('gameLog.body.selectStream') }}
      </p>
      <p v-else-if="eventKeys.length === 0" class="py-8 text-center opacity-60">
        {{ t('gameLog.body.noRecordsForStream') }}
      </p>

      <template v-else>
        <div role="tablist" class="tabs tabs-bordered">
          <button
            v-for="(name, key) in views"
            :key="key"
            role="tab"
            class="tab"
            :class="{ 'tab-active': view === key }"
            @click="setTab(key)"
          >
            {{ name }}
          </button>
        </div>

        <template v-if="currentState">
          <!-- 3つのタブ共通のツールバー (検索語はタブを切り替えても残る。件数・表示項目はタブごと) -->
          <GameLogToolbar
            v-model:query="query"
            :shown="counts.shown"
            :total="counts.total"
            :columns="settings.columns[view]"
            :columnOptions="columnOptions"
            @setColumn="(key, visible) => setColumn(view, key, visible)"
          />
          <!-- ユーザー別タブ: 自己ベストの基準の切り替え -->
          <div v-if="view === 'users'" class="flex flex-wrap items-center gap-2">
            <span class="text-sm opacity-60">{{ t('gameLog.users.bestOrder') }}</span>
            <div class="join">
              <button
                v-for="(name, key) in bestOrders"
                :key="key"
                class="btn btn-sm join-item"
                :class="{ 'btn-primary': bestOrder === key }"
                @click="setBestOrder(key)"
              >
                {{ name }}
              </button>
            </div>
          </div>
          <RankingTable
            v-if="view === 'ranking'"
            v-model:best-order="bestOrder"
            :state="currentState"
            :query="query"
            :columns="settings.columns.ranking"
            @counts="counts = $event"
          />
          <UserStatsTable
            v-else-if="view === 'users'"
            :state="currentState"
            :bestOrder="bestOrder"
            :query="query"
            :columns="settings.columns.users"
            @counts="counts = $event"
          />
          <LogList
            v-else
            :state="currentState"
            :query="query"
            :columns="settings.columns.logs"
            :sortKey="settings.logSortKey"
            :sortDirection="settings.logSortDirection"
            @counts="counts = $event"
            @sort="sortLogs"
          />
        </template>
      </template>
    </section>
  </main>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { GameStateListItemType, GameStateType, StreamGameFileType } from '@/types/api'
  import type { ConsoleStatus, RankingSortOrder } from '@/console/types'
  import { eventLabelOf, type BestOrder } from '../scripts/summarizeState'
  import RecordCalendar from '@/console/common/components/RecordCalendar.vue'
  import StreamList from './StreamList.vue'
  import RankingTable from './RankingTable.vue'
  import UserStatsTable from './UserStatsTable.vue'
  import LogList from './LogList.vue'
  import GameLogToolbar from './GameLogToolbar.vue'
  import { useGameLogView } from '../composables/useGameLogView'
  import { useGameLogColumnLabels } from '../composables/useGameLogColumnLabels'
  import { GAME_LOG_COLUMN_KEYS, type GameLogTab } from '../scripts/gameLogView'

  const { t } = useI18n()

  const props = defineProps<{
    status: ConsoleStatus
    streams: GameStateListItemType[] // カレンダーで選んだ日の配信
    streamDates: string[]
    selectedDate: string | null
    selectedStreamId: string | null
    file: StreamGameFileType | null
    fileLoading: boolean
    eventKeys: string[]
    selectedEventKey: string | null
    currentState: GameStateType | null
  }>()

  const emit = defineEmits<{
    selectDate: [date: string]
    selectStream: [streamId: string]
    removeStream: [streamId: string]
    selectEventKey: [eventKey: string]
  }>()

  const views = computed<Record<GameLogTab, string>>(() => ({
    ranking: t('gameLog.body.views.ranking'),
    users: t('gameLog.body.views.users'),
    logs: t('gameLog.body.views.logs'),
  }))

  // 見え方 (最後に見たタブ・タブごとの表示項目は localStorage に覚える。検索語は3つのタブで共通)
  const { query, settings, setTab, setColumn, sortLogs } = useGameLogView()
  const view = computed(() => settings.value.tab)
  const { columnLabel } = useGameLogColumnLabels()
  const columnOptions = computed(() =>
    GAME_LOG_COLUMN_KEYS[view.value].map((key) => ({
      key,
      label: columnLabel(view.value, key, props.currentState),
    }))
  )
  // 表示中のタブの件数 (絞り込み後 / 全件。表示中のタブが知らせてくる)
  const counts = ref({ shown: 0, total: 0 })

  // 自己ベストの基準 (eventKey ごとに覚える。メモリ内のみ)
  const bestOrderByEvent = ref<Record<string, BestOrder>>({})
  const bestOrder = computed<BestOrder>(
    () => (props.selectedEventKey ? bestOrderByEvent.value[props.selectedEventKey] : undefined) ?? 'high'
  )
  const setBestOrder = (order: BestOrder) => {
    if (props.selectedEventKey) bestOrderByEvent.value[props.selectedEventKey] = order
  }
  const bestOrders = computed<Record<Exclude<RankingSortOrder, 'new'>, string>>(() => ({
    high: t('gameLog.ranking.sort.high'),
    low: t('gameLog.ranking.sort.low'),
  }))
</script>
