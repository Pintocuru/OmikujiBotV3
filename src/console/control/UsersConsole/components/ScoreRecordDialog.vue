<!-- src/console/control/UsersConsole/components/ScoreRecordDialog.vue -->
<!-- 記録タイトル・概要を入力して、記録保存と得点リセットを実行する -->
<template>
  <dialog ref="dialogRef" class="modal">
    <div class="modal-box max-w-lg">
      <h3 class="text-lg font-bold">{{ usersMessages.scoreRecord.title }}</h3>
      <p class="py-2 text-sm opacity-70">{{ usersMessages.scoreRecord.description }}</p>
      <div v-if="error" class="alert alert-error my-2 py-2 text-sm">{{ error }}</div>

      <label class="form-control w-full gap-1">
        <span class="label-text">{{ usersMessages.scoreRecord.titleLabel }}</span>
        <input
          v-model="title"
          type="text"
          class="input input-bordered input-sm w-full"
          :maxlength="usersMessages.scoreRecord.titleMaxLength"
          :placeholder="usersMessages.scoreRecord.titlePlaceholder"
          :disabled="saving"
        />
      </label>

      <label class="form-control mt-3 w-full gap-1">
        <span class="label-text">{{ usersMessages.scoreRecord.descriptionLabel }}</span>
        <textarea
          v-model="description"
          class="textarea textarea-bordered w-full"
          rows="4"
          :maxlength="usersMessages.scoreRecord.descriptionMaxLength"
          :placeholder="usersMessages.scoreRecord.descriptionPlaceholder"
          :disabled="saving"
        />
      </label>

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
  import { ref } from 'vue'
  import { usersMessages } from '../maps/UsersMessageMap'

  defineProps<{ saving: boolean; error: string }>()
  const emit = defineEmits<{ save: [input: { title: string; description: string }] }>()

  const dialogRef = ref<HTMLDialogElement>()
  const title = ref('')
  const description = ref('')

  const open = () => {
    title.value = ''
    description.value = ''
    dialogRef.value?.showModal()
  }
  const close = () => dialogRef.value?.close()
  const save = () => emit('save', { title: title.value.trim(), description: description.value.trim() })

  defineExpose({ open, close })
</script>
