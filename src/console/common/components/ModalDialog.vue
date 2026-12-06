<!-- src/console/common/components/ModalDialog.vue -->
<!-- 各画面の編集ダイアログで共通する外枠 (タイトル・本文・操作ボタン)。busy の間は、ESC や背景のクリックでも閉じない -->
<template>
  <dialog ref="dialogRef" class="modal" @close="emit('close')" @cancel="onCancel">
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

  const props = withDefaults(defineProps<{ title: string; size?: 'sm' | 'lg' | 'xl'; busy?: boolean }>(), {
    size: 'lg',
    busy: false,
  })

  const { t } = useI18n()

  const emit = defineEmits<{ close: [] }>()
  const sizeClass = {
    sm: 'max-w-sm',
    lg: 'max-w-lg',
    xl: 'max-w-2xl',
  } as const

  // ESC で閉じるのを、保存中は止める
  const onCancel = (event: Event) => {
    if (props.busy) event.preventDefault()
  }

  const dialogRef = ref<HTMLDialogElement | null>(null)
  const open = () => dialogRef.value?.showModal()
  const close = () => dialogRef.value?.close()

  defineExpose({ open, close })
</script>
