<!-- src/console/common/components/ModalDialog.vue -->
<!-- UsersConsole の編集ダイアログで共通する外枠 -->
<template>
  <dialog ref="dialogRef" class="modal" @close="emit('close')">
    <div class="modal-box" :class="sizeClass[size]">
      <h3 class="text-lg font-bold">{{ title }}</h3>
      <slot />
      <div class="modal-action">
        <slot name="actions" />
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button :disabled="busy" :aria-label="t('common.dialog.close')" />
    </form>
  </dialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref } from 'vue'

  withDefaults(defineProps<{ title: string; size?: 'sm' | 'lg'; busy?: boolean }>(), {
    size: 'lg',
    busy: false,
  })

  const { t } = useI18n()

  const emit = defineEmits<{ close: [] }>()
  const sizeClass = {
    sm: 'max-w-sm',
    lg: 'max-w-lg',
  } as const

  const dialogRef = ref<HTMLDialogElement | null>(null)
  const open = () => dialogRef.value?.showModal()
  const close = () => dialogRef.value?.close()

  defineExpose({ open, close })
</script>
