<!-- src/console/log/ScoreRecords/ScoreRecords.vue -->
<template>
  <div class="flex flex-col">
    <ScoreRecordsToolbar
      v-model:autoRefresh="autoRefresh"
      :status="status"
      :lastLoadedAt="lastLoadedAt"
      @refresh="refresh"
    />
    <div v-if="actionError" class="alert alert-warning mx-4 mt-3 py-2 text-sm">
      <span class="break-all">{{ actionError }}</span>
    </div>
    <StatusNotice :status="status" :errorMessage="errorMessage" />
    <ScoreRecordsBody
      v-if="status === 'loading' || status === 'online'"
      :records="records"
      :selectedNumber="selectedNumber"
      :selectedRecord="selectedRecord"
      @select="selectRecord"
      @remove="removeRecord"
    />
  </div>
</template>

<script setup lang="ts">
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import ScoreRecordsToolbar from './components/ScoreRecordsToolbar.vue'
  import ScoreRecordsBody from './components/ScoreRecordsBody.vue'
  import { useScoreRecords } from './composables/useScoreRecords'

  const {
    records,
    selectedNumber,
    selectedRecord,
    status,
    errorMessage,
    actionError,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectRecord,
    removeRecord,
  } = useScoreRecords()
</script>
