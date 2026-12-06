<!-- src/console/log/ScoreRecords/components/ScoreRecordEditDialog.vue -->
<!-- 保存済みの記録の、タイトル・概要を直す (得点やユーザーは変えない) -->
<template>
  <dialog ref="dialogRef" class="modal" @close="emit('closed')">
    <div class="modal-box max-w-lg">
      <h3 class="text-lg font-bold">{{ t('scoreRecords.editDialog.title', { number: record?.number ?? 0 }) }}</h3>
      <p class="py-2 text-sm opacity-70">{{ t('scoreRecords.editDialog.description') }}</p>
      <div v-if="error" class="alert alert-error my-2 py-2 text-sm">{{ error }}</div>

      <ScoreRecordFields
        ref="fieldsRef"
        v-model:title="title"
        v-model:description="description"
        :disabled="saving"
        @submit="save"
      />

      <div class="modal-action">
        <button class="btn btn-ghost btn-sm" :disabled="saving" @click="close">
          {{ t('common.dialog.cancel') }}
        </button>
        <button class="btn btn-primary btn-sm" :disabled="saving" @click="save">
          <span v-if="saving" class="loading loading-spinner loading-xs" />
          {{ t('common.dialog.save') }}
        </button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button :disabled="saving">{{ t('common.dialog.close') }}</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { nextTick, ref } from 'vue'
  import ScoreRecordFields from '@/console/common/components/ScoreRecordFields.vue'
  import type { ScoreRecordType } from '@/types/api'

  const { t } = useI18n()

  defineProps<{ saving: boolean; error: string }>()
  const emit = defineEmits<{
    save: [input: { number: number; title: string; description: string }]
    closed: []
  }>()

  const dialogRef = ref<HTMLDialogElement>()
  const fieldsRef = ref<InstanceType<typeof ScoreRecordFields>>()
  const record = ref<ScoreRecordType | null>(null)
  const title = ref('')
  const description = ref('')

  const open = (target: ScoreRecordType) => {
    record.value = target
    title.value = target.title
    description.value = target.description
    dialogRef.value?.showModal()
    void nextTick(() => fieldsRef.value?.focusTitle())
  }
  const close = () => dialogRef.value?.close()
  const save = () => {
    if (!record.value) return
    emit('save', { number: record.value.number, title: title.value.trim(), description: description.value.trim() })
  }

  defineExpose({ open, close })
</script>
