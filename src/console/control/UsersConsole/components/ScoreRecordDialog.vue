<!-- src/console/control/UsersConsole/components/ScoreRecordDialog.vue -->
<!-- 記録タイトル・概要を入力して、記録保存と得点リセットを実行する -->
<template>
  <dialog ref="dialogRef" class="modal">
    <div class="modal-box max-w-lg">
      <h3 class="text-lg font-bold">{{ usersMessages.scoreRecord.title }}</h3>
      <p class="py-2 text-sm opacity-70">{{ usersMessages.scoreRecord.description }}</p>
      <div v-if="error" class="alert alert-error my-2 py-2 text-sm">{{ error }}</div>

      <ScoreRecordFields
        ref="fieldsRef"
        v-model:title="title"
        v-model:description="description"
        :suggestions="recentTitles"
        :disabled="saving"
        @submit="save"
      />

      <div class="modal-action">
        <button class="btn btn-ghost btn-sm" :disabled="saving" @click="close">
          {{ usersMessages.scoreRecord.cancel }}
        </button>
        <button class="btn btn-primary btn-sm" :disabled="saving" @click="save">
          <span v-if="saving" class="loading loading-spinner loading-xs" />
          {{ usersMessages.scoreRecord.save }}
        </button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop"><button :disabled="saving">close</button></form>
  </dialog>
</template>

<script setup lang="ts">
  import { nextTick, ref } from 'vue'
  import ScoreRecordFields from '@/console/common/components/ScoreRecordFields.vue'
  import { usersMessages } from '../maps/UsersMessageMap'
  import type { RecordTitleSuggestion } from '../composables/useRecordTitleSuggestion'

  const props = defineProps<{ saving: boolean; error: string }>()
  const emit = defineEmits<{ save: [input: { title: string; description: string }] }>()

  const dialogRef = ref<HTMLDialogElement>()
  const fieldsRef = ref<InstanceType<typeof ScoreRecordFields>>()
  const title = ref('')
  const description = ref('')
  const recentTitles = ref<string[]>([])

  /** タイトルには前回の候補 (番号を +1 したもの) を入れて開く。概要は毎回空 */
  const open = (suggestion?: RecordTitleSuggestion) => {
    title.value = suggestion?.title ?? ''
    description.value = ''
    recentTitles.value = suggestion?.recent ?? []
    dialogRef.value?.showModal()
    void nextTick(() => fieldsRef.value?.focusTitle())
  }
  const close = () => dialogRef.value?.close()
  const save = () => {
    if (props.saving) return
    emit('save', { title: title.value.trim(), description: description.value.trim() })
  }

  defineExpose({ open, close })
</script>
