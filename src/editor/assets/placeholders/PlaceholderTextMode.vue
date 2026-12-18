<!-- src/editor/assets/placeholders/PlaceholderTextMode.vue -->
<template>
  <button @click="open" class="btn btn-sm btn-secondary">
    <Text class="w-4 h-4" />
    {{ t('placeholder.textMode') }}
  </button>

  <BaseEditDialog
    ref="baseDialog"
    :title="t('placeholder.textMode')"
    icon="FileText"
    bodyClass="h-[50vh]"
    :saveDisabled="hasErrors || validItemsCount === 0"
    @save="handleSave"
  >
    <div class="flex flex-col h-full p-3 gap-3">
      <div class="form-control flex-1 flex flex-col min-h-0">
        <div class="label shrink-0">
          <span class="label-text font-medium">{{ t('placeholder.textInputLabel') }}</span>
          <div class="flex items-center gap-2">
            <span class="label-text-alt">{{ t('placeholder.lineCount', { count: lineCount }) }}</span>
            <a
              href="https://github.com/Pintocuru/OmikujiBot-Docs/blob/main/core/ConfigEditor/sub/Placeholder.md"
              target="_blank"
              rel="noopener noreferrer"
              class="btn btn-ghost btn-xs btn-square"
              :aria-label="t('placeholder.inputFormat')"
              :title="t('placeholder.inputFormat')"
            >
              <CircleHelp class="w-4 h-4" />
            </a>
          </div>
        </div>
        <p class="text-xs text-base-content/60 shrink-0">{{ t('placeholder.textModeHint') }}</p>
        <textarea
          v-model="textContent"
          autofocus
          class="textarea textarea-bordered flex-1 min-h-40 font-mono text-sm resize-none w-full"
          :placeholder="t('placeholder.textareaPlaceholder')"
          @keydown.ctrl.enter="handleCtrlEnter"
        />
      </div>
      <div v-if="hasErrors" class="alert alert-error shrink-0">
        <span class="text-lg">⚠️</span>
        <div>
          <div class="font-semibold">{{ t('placeholder.hasErrorTitle') }}</div>
          <div class="text-sm">{{ t('placeholder.hasErrorBody', { count: errorCount }) }}</div>
        </div>
      </div>
    </div>
  </BaseEditDialog>
</template>

<script setup lang="ts">
  import { ref, toRef } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Text, CircleHelp } from '@lucide/vue'
  import type { WeightValuesArrayType } from '@/types/OmikujiData'
  import BaseEditDialog from '@/editor/parts/BaseEditDialog.vue'
  import { usePlaceholderTextMode } from './composables/usePlaceholderTextMode'

  const { t } = useI18n()
  const props = defineProps<{ initialValues: WeightValuesArrayType }>()
  const emit = defineEmits<{ save: [values: WeightValuesArrayType] }>()
  const baseDialog = ref<InstanceType<typeof BaseEditDialog> | null>(null)
  const { textContent, lineCount, hasErrors, validItemsCount, errorCount, initializeText, convertTextToValues } =
    usePlaceholderTextMode(toRef(props, 'initialValues'))

  const handleSave = () => {
    if (hasErrors.value || validItemsCount.value === 0) return
    emit('save', convertTextToValues())
  }
  const handleCtrlEnter = () => {
    if (hasErrors.value || validItemsCount.value === 0) return
    handleSave()
    baseDialog.value?.close()
  }
  const open = () => {
    initializeText()
    baseDialog.value?.showModal()
  }
</script>
