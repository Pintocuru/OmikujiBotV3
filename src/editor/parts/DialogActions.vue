<!-- src/editor/parts/DialogActions.vue -->
<!-- ダイアログ下部の「キャンセル / 確定」ボタン。BaseDialog の #actions スロットに置く(BaseEditDialog も内部で使う) -->
<template>
  <div class="flex justify-end gap-2">
    <button type="button" class="btn btn-sm btn-ghost gap-2" @click="emit('cancel')">
      <X class="w-4 h-4" />
      {{ cancelLabel ?? t('common.actions.cancel') }}
    </button>
    <button type="button" class="btn btn-sm btn-primary gap-2" :disabled="confirmDisabled" @click="emit('confirm')">
      <component :is="confirmIcon" class="w-4 h-4" />
      {{ confirmLabel ?? t('common.actions.save') }}
    </button>
  </div>
</template>

<script setup lang="ts">
  import type { Component } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Save, X } from '@lucide/vue'

  const { t } = useI18n()

  withDefaults(
    defineProps<{
      /** 確定ボタンの文言(省略時は「保存」) */
      confirmLabel?: string
      /** 確定ボタンのアイコン(Lucide のコンポーネント。省略時は Save) */
      confirmIcon?: Component
      confirmDisabled?: boolean
      /** キャンセルボタンの文言(省略時は「キャンセル」) */
      cancelLabel?: string
    }>(),
    { confirmLabel: undefined, confirmIcon: () => Save, confirmDisabled: false, cancelLabel: undefined }
  )

  const emit = defineEmits<{ cancel: []; confirm: [] }>()
</script>
