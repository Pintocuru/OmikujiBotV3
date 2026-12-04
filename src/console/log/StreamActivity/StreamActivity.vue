<!-- src/console/log/StreamActivity/StreamActivity.vue -->
<!-- 活動の記録 (配信ごとのユーザー別コメント数・ギフト金額) を見る画面。読み取り専用 -->
<template>
  <div class="flex flex-col">
    <StreamActivityToolbar
      v-model:autoRefresh="autoRefresh"
      :status="status"
      :lastLoadedAt="lastLoadedAt"
      @refresh="refresh"
    />

    <div v-if="actionError" class="alert alert-warning mx-4 mt-3 py-2 text-sm">
      <span class="break-all">{{ actionError }}</span>
    </div>

    <StatusNotice :status="status" :errorMessage="errorMessage" />

    <StreamActivityBody
      v-if="status === 'loading' || status === 'online'"
      :status="status"
      :streams="streams"
      :selectedStreamId="selectedStreamId"
      :data="data"
      @selectStream="selectStream"
      @removeStream="removeStream"
    />
  </div>
</template>

<script setup lang="ts">
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import StreamActivityToolbar from './components/StreamActivityToolbar.vue'
  import StreamActivityBody from './components/StreamActivityBody.vue'
  import { useStreamActivity } from './composables/useStreamActivity'

  const {
    streams,
    selectedStreamId,
    data,
    status,
    errorMessage,
    actionError,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectStream,
    removeStream,
  } = useStreamActivity()
</script>
