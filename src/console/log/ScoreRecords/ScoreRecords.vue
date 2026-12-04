<!-- src/console/log/ScoreRecords/ScoreRecords.vue -->
<template>
  <div class="flex flex-col">
    <ScoreRecordsToolbar
      v-model:autoRefresh="autoRefresh"
      :status="status"
      :lastLoadedAt="lastLoadedAt"
      @refresh="refresh"
    />
    <StatusNotice :status="status" :errorMessage="errorMessage" />
    <ScoreRecordsBody
      v-if="status === 'loading' || status === 'online'"
      :status="status"
      :records="records"
      :selectedNumber="selectedNumber"
      :selectedRecord="selectedRecord"
      @select="selectRecord"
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
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectRecord,
  } = useScoreRecords()
</script>
