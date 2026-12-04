<!-- src/console/log/ScoreRecords/ScoreRecords.vue -->
<!-- 保存済みの得点・チームの記録帳。タイトル・概要の修正と、記録の削除ができる -->
<template>
  <div class="flex flex-col">
    <ScoreRecordsToolbar
      v-model:autoRefresh="autoRefresh"
      :status="status"
      :lastLoadedAt="lastLoadedAt"
      @refresh="refresh"
    />
    <StatusNotice :status="status" :errorMessage="errorMessage" />
    <div v-if="actionError && !editDialogOpen" class="mx-auto w-full max-w-6xl px-4 pt-4">
      <div class="alert alert-error py-2 text-sm">
        <span class="break-all">{{ scoreRecordsMessages.errors.action(actionError) }}</span>
      </div>
    </div>
    <ScoreRecordsBody
      v-if="status === 'loading' || status === 'online'"
      :status="status"
      :records="records"
      :selectedNumber="selectedNumber"
      :selectedRecord="selectedRecord"
      @select="selectRecord"
      @edit="openEditDialog"
      @remove="confirmRemove"
    />
    <ScoreRecordEditDialog
      ref="editDialog"
      :saving="saving"
      :error="actionError ? scoreRecordsMessages.errors.action(actionError) : ''"
      @save="handleSave"
      @closed="editDialogOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import type { ScoreRecordType } from '@/types/api'
  import ScoreRecordEditDialog from './components/ScoreRecordEditDialog.vue'
  import ScoreRecordsToolbar from './components/ScoreRecordsToolbar.vue'
  import ScoreRecordsBody from './components/ScoreRecordsBody.vue'
  import { useScoreRecords } from './composables/useScoreRecords'
  import { scoreRecordsMessages } from './maps/ScoreRecordsMessageMap'

  const {
    records,
    selectedNumber,
    selectedRecord,
    status,
    errorMessage,
    actionError,
    saving,
    lastLoadedAt,
    autoRefresh,
    refresh,
    selectRecord,
    updateRecord,
    deleteRecord,
  } = useScoreRecords()

  const editDialog = ref<InstanceType<typeof ScoreRecordEditDialog>>()
  const editDialogOpen = ref(false)

  const openEditDialog = (record: ScoreRecordType) => {
    actionError.value = ''
    editDialogOpen.value = true
    editDialog.value?.open(record)
  }

  const handleSave = async (input: { number: number; title: string; description: string }) => {
    if (await updateRecord(input)) editDialog.value?.close()
  }

  const confirmRemove = async (record: ScoreRecordType) => {
    const confirmed = await dialog.confirmDelete({
      title: scoreRecordsMessages.record.removeTitle(record.number),
      text: scoreRecordsMessages.record.removeText,
    })
    if (confirmed) await deleteRecord(record.number)
  }
</script>
