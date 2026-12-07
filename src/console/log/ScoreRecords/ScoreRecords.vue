<!-- src/console/log/ScoreRecords/ScoreRecords.vue -->
<!-- 保存済みの得点・チームの記録帳。タイトル・概要・得点の修正と、記録の削除ができる -->
<template>
  <div class="flex flex-col">
    <!-- 更新ツールバー -->
    <ConsoleToolbar
      v-model:autoRefresh="autoRefresh"
      :status="status"
      :lastLoadedAt="lastLoadedAt"
      @refresh="refresh"
    />

    <!-- ステータス＆エラー -->
    <StatusNotice :status="status" :errorMessage="errorMessage" />
    <div v-if="actionError && !editDialogOpen" class="mx-auto w-full max-w-6xl px-4 pt-4">
      <ErrorAlert>{{ t('scoreRecords.errors.action', { message: actionError }) }}</ErrorAlert>
    </div>

    <!-- スコア記録一覧 -->
    <ScoreRecordsBody
      v-if="status === 'loading' || status === 'online'"
      :status="status"
      :records="visibleRecords"
      :recordDates="recordDates"
      :selectedDate="selectedDate"
      :selectedNumber="selectedNumber"
      :selectedRecord="selectedRecord"
      @selectDate="selectDate"
      @select="selectRecord"
      @edit="openEditDialog"
      @remove="confirmRemove"
    />

    <!-- ダイアログ -->
    <ScoreRecordEditDialog
      ref="editDialog"
      :saving="saving"
      :error="actionError ? t('scoreRecords.errors.action', { message: actionError }) : ''"
      @save="handleSave"
      @closed="editDialogOpen = false"
    />
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref } from 'vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import ConsoleToolbar from '@/console/common/components/ConsoleToolbar.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import type { ScoreRecordType, UpdateScoreRecordRequestType } from '@/types/api'
  import ScoreRecordEditDialog from './components/ScoreRecordEditDialog.vue'
  import ScoreRecordsBody from './components/ScoreRecordsBody.vue'
  import { useScoreRecords } from './composables/useScoreRecords'

  const { t } = useI18n()

  const {
    visibleRecords,
    recordDates,
    selectedDate,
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
    selectDate,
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

  const handleSave = async (input: UpdateScoreRecordRequestType) => {
    if (await updateRecord(input)) editDialog.value?.close()
  }

  const confirmRemove = async (record: ScoreRecordType) => {
    const confirmed = await dialog.confirmDelete({
      title: t('scoreRecords.record.removeTitle', { number: record.number }),
      text: t('scoreRecords.record.removeText'),
    })
    if (confirmed) await deleteRecord(record.number)
  }
</script>
