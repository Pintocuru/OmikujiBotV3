<!-- src/console/control/UsersConsole/components/ScoreRecordDialog.vue -->
<!-- 記録タイトル・概要を入力して、記録保存と得点リセットを実行する -->
<template>
  <ModalDialog ref="modalDialogRef" :title="t('usersConsole.scoreRecord.title')" :busy="saving">
    <p class="py-2 text-sm opacity-70">{{ t('usersConsole.scoreRecord.description') }}</p>
    <p class="text-sm">{{ t('usersConsole.scoreRecord.targetCount', { count: targetCount }) }}</p>
    <p v-if="!canSave" class="py-1 text-sm text-warning">{{ t('usersConsole.scoreRecord.noTargets') }}</p>
    <p class="py-1 text-xs opacity-60">{{ t('usersConsole.scoreRecord.giftNote') }}</p>
    <ErrorAlert v-if="error" class="my-2">{{ error }}</ErrorAlert>

    <ScoreRecordFields
      ref="fieldsRef"
      v-model:title="title"
      v-model:description="description"
      :suggestions="recentTitles"
      :disabled="saving"
      @submit="save"
    />

    <template #actions>
      <button class="btn btn-ghost btn-sm" :disabled="saving" @click="close">
        {{ t('common.dialog.cancel') }}
      </button>
      <button class="btn btn-primary btn-sm" :disabled="saving || !canSave" @click="save">
        <span v-if="saving" class="loading loading-spinner loading-xs" />
        {{ t('usersConsole.scoreRecord.save') }}
      </button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { nextTick, ref } from 'vue'
  import ScoreRecordFields from '@/console/common/components/ScoreRecordFields.vue'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import type { RecordTitleSuggestion } from '../composables/useRecordTitleSuggestion'

  const { t } = useI18n()

  const props = defineProps<{ saving: boolean; error: string; targetCount: number; canSave: boolean }>()
  const emit = defineEmits<{ save: [input: { title: string; description: string }] }>()

  const modalDialogRef = ref<InstanceType<typeof ModalDialog>>()
  const fieldsRef = ref<InstanceType<typeof ScoreRecordFields>>()
  const title = ref('')
  const description = ref('')
  const recentTitles = ref<string[]>([])

  /** タイトルには前回の候補 (番号を +1 したもの) を入れて開く。概要は毎回空 */
  const open = (suggestion?: RecordTitleSuggestion) => {
    title.value = suggestion?.title ?? ''
    description.value = ''
    recentTitles.value = suggestion?.recent ?? []
    modalDialogRef.value?.open()
    void nextTick(() => fieldsRef.value?.focusTitle())
  }
  const close = () => modalDialogRef.value?.close()
  const save = () => {
    if (props.saving || !props.canSave) return
    emit('save', { title: title.value.trim(), description: description.value.trim() })
  }

  defineExpose({ open, close })
</script>
