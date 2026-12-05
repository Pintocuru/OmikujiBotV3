<!-- src/console/control/UsersConsole/components/UsersResetDialog.vue -->
<!-- 消去する項目をチェックボックスで選び、選択項目を列挙して確認してからリセットする -->
<template>
  <ModalDialog ref="modalDialogRef" :title="usersMessages.reset.title" size="sm" :busy="confirming">
    <p class="py-2 text-sm opacity-70">{{ usersMessages.reset.description }}</p>

    <fieldset class="space-y-1 py-2">
      <label
        v-for="target in resetTargets"
        :key="target"
        class="label cursor-pointer justify-start gap-3 rounded-box px-2 py-1.5 text-sm hover:bg-base-200"
      >
        <input v-model="selectedTargets" type="checkbox" :value="target" class="checkbox checkbox-sm" />
        <span>{{ usersMessages.reset.targets[target] }}</span>
      </label>
    </fieldset>

    <template #actions>
      <button class="btn btn-ghost btn-sm" :disabled="confirming" @click="close">
        {{ dialogMessages.cancel }}
      </button>
      <button
        class="btn btn-warning btn-sm"
        :disabled="selectedTargets.length === 0 || confirming"
        @click="confirmReset"
      >
        {{ usersMessages.reset.nextButton }}
      </button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { dialog } from '@/common/Dialog/dialogState'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import { dialogMessages } from '@/console/common/maps/DialogMessageMap'
  import { UserStatsResetTargetSchema, type UserStatsResetTargetType } from '@/types/api'
  import { usersMessages } from '../maps/UsersMessageMap'

  const emit = defineEmits<{ reset: [targets: UserStatsResetTargetType[]] }>()

  const resetTargets = UserStatsResetTargetSchema.options

  const modalDialogRef = ref<InstanceType<typeof ModalDialog>>()
  const selectedTargets = ref<UserStatsResetTargetType[]>([])
  const confirming = ref(false)

  const open = () => {
    selectedTargets.value = []
    modalDialogRef.value?.open()
  }
  const close = () => modalDialogRef.value?.close()

  const confirmReset = async () => {
    const targets = resetTargets.filter((target) => selectedTargets.value.includes(target))
    if (targets.length === 0 || confirming.value) return

    confirming.value = true
    try {
      const confirmed = await dialog.confirm({
        tone: 'warning',
        title: usersMessages.reset.confirmTitle,
        text: usersMessages.reset.confirmText,
        items: targets.map((target) => usersMessages.reset.targets[target]),
        note: usersMessages.reset.confirmNote,
        confirmLabel: usersMessages.reset.confirmButton,
      })
      if (!confirmed) return

      close()
      emit('reset', targets)
    } finally {
      confirming.value = false
    }
  }

  defineExpose({ open, close })
</script>
