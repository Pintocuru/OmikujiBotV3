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
            {{ key }}
            <span class="badge badge-sm">{{ file?.states[key]?.logs.length ?? 0 }}</span>
          </button>
        </div>
      </div>
    </aside>

    <section class="flex min-w-0 flex-col gap-3">
      <p v-if="fileLoading || status === 'loading'" class="py-8 text-center opacity-60">{{ t('gameLog.body.loading') }}</p>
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
            @click="view = key"
          >
            {{ name }}
          </button>
        </div>

        <template v-if="currentState">
          <RankingTable v-if="view === 'ranking'" :state="currentState" />
          <UserStatsTable v-else-if="view === 'users'" :state="currentState" />
          <LogList v-else :state="currentState" />
        </template>
      </template>
    </section>
  </main>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { GameStateListItemType, GameStateType, StreamGameFileType } from '@/types/api'
  import type { ConsoleStatus } from '@/console/types'
  import RecordCalendar from '@/console/common/components/RecordCalendar.vue'
  import StreamList from './StreamList.vue'
  import RankingTable from './RankingTable.vue'
  import UserStatsTable from './UserStatsTable.vue'
  import LogList from './LogList.vue'

  const { t } = useI18n()

  defineProps<{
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

  const views = computed(() => ({
    ranking: t('gameLog.body.views.ranking'),
    users: t('gameLog.body.views.users'),
    logs: t('gameLog.body.views.logs'),
  }))
  const view = ref<keyof typeof views.value>('ranking')
</script>
