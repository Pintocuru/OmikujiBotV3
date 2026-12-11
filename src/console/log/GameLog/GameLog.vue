<!-- src/console/log/GameLog/GameLog.vue -->
<!-- ゲームの記録 (配信ごとのランキング・ユーザー別・ログ) を見る画面 -->
<template>
  <div class="flex flex-col">
    <ConsoleToolbar v-model:autoRefresh="autoRefresh" :status="status" :lastLoadedAt="lastLoadedAt" @refresh="refresh">
      <!-- 開発サーバー専用: 本番では GameRanking が記録を追記するが、開発サーバーには追記する側がいない -->
      <button
        v-if="isDev"
        class="btn btn-sm btn-outline btn-accent"
        :disabled="adding"
        :title="gameLogDevMessages.mockTitle"
        @click="addMockLogs"
      >
        {{ gameLogDevMessages.mock }}
      </button>
    </ConsoleToolbar>
    <ErrorAlert v-if="mockError" class="mx-4 mt-3">{{ gameLogDevMessages.mockError(mockError) }}</ErrorAlert>

    <StatusNotice
      v-if="lastLoadedAt === 0 || status === 'offline' || status === 'error'"
      :status="status"
      :errorMessage="errorMessage"
      :compact="lastLoadedAt > 0"
    />

    <GameLogBody
      v-if="status === 'loading' || status === 'online' || lastLoadedAt > 0"
      :status="status"
      :streams="visibleStreams"
      :streamDates="streamDates"
      :selectedDate="selectedDate"
      :selectedStreamId="selectedStreamId"
      :file="file"
      :fileLoading="fileLoading"
      :eventKeys="eventKeys"
      :selectedEventKey="selectedEventKey"
      :currentState="currentState"
      @selectDate="selectDate"
      @selectStream="selectStream"
      @removeStream="confirmRemoveStream"
      @selectEventKey="selectEventKey"
    />
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { isDev } from '@/common/AppEnv'
  import { dialog } from '@/common/Dialog/dialogState'
  import ConsoleToolbar from '@/console/common/components/ConsoleToolbar.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import GameLogBody from './components/GameLogBody.vue'
  import { useConsoleFormat } from '@/console/composables/useConsoleFormat'
  import { useGameLog } from './composables/useGameLog'
  import { useMockGameLogs } from './composables/useMockGameLogs'
  import { gameLogDevMessages } from './maps/GameLogDevMessageMap'

  const { t } = useI18n()
  const { formatStreamId } = useConsoleFormat()

  const {
    visibleStreams,
    streamDates,
    selectedDate,
    selectedStreamId,
    file,
    fileLoading,
    eventKeys,
    selectedEventKey,
    currentState,
    status,
    errorMessage,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectStream,
    selectDate,
    selectEventKey,
    removeStream,
  } = useGameLog()

  const confirmRemoveStream = async (streamId: string) => {
    const stream = formatStreamId(streamId)
    const confirmed = await dialog.confirmDelete({
      title: t('gameLog.streams.removeTitle', { stream }),
      text: t('gameLog.streams.removeText'),
    })
    if (confirmed) await removeStream(streamId)
  }

  // 開発サーバー専用: テスト用の記録を追加して、追加した配信・イベントを開く
  const { adding, mockError, addMockGameLogs } = useMockGameLogs()
  const addMockLogs = async () => {
    const added = await addMockGameLogs(selectedStreamId.value, selectedEventKey.value)
    if (!added) return
    await refresh()
    await selectStream(added.streamId)
    selectEventKey(added.eventKey)
  }
</script>
