<!-- src/editor/helpers/shared/MappingChangerDialog.vue -->
<!-- キャラクター変更・iconKey 変更で共用するモーダルの外枠(本文はスロット、フッターは「キャンセル / 変更を実行」) -->
<template>
  <BaseDialog :open="open" :title="title" :icon="icon" size="3xl" @update:open="onUpdateOpen">
    <div class="space-y-4">
      <slot />
    </div>

    <template #actions>
      <ModalFooterActions
        class="w-full"
        :on-cancel="() => emit('close')"
        :on-save="() => emit('execute')"
        :save-name="t('mapping.execute')"
        :disabled="!canExecute"
      />
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import ModalFooterActions from '@/editor/parts/ModalFooterActions.vue'
  import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  const { t } = useI18n()

  defineProps<{
    open: boolean
    title: string
    icon: LucideIconName
    canExecute: boolean
  }>()

  const emit = defineEmits<{
    close: []
    execute: []
  }>()

  // ×・Esc・バックドロップで閉じたときも、編集中のマッピングを破棄する(close に集約)
  const onUpdateOpen = (open: boolean) => {
    if (!open) emit('close')
  }
</script>
