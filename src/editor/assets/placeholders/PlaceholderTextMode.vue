<!-- src/editor/assets/placeholders/PlaceholderTextMode.vue -->
<template>
  <button type="button" class="btn btn-sm btn-secondary" @click="open">
    <FileText class="w-4 h-4" />
    {{ t('placeholder.textMode') }}
  </button>

  <BaseEditDialog
    ref="baseDialog"
    :title="t('placeholder.textMode')"
    icon="FileText"
    bodyClass="h-[50vh]"
    :saveDisabled="!canSave"
    @save="handleSave"
  >
    <div class="flex flex-col h-full p-3 gap-3">
      <div class="form-control flex-1 flex flex-col min-h-0">
        <div class="label shrink-0">
          <span class="label-text font-medium">{{ t('placeholder.textInputLabel') }}</span>
          <div class="flex items-center gap-2">
            <span class="label-text-alt inline-flex items-center gap-1 tabular-nums">
              <ListOrdered class="w-3.5 h-3.5" />
              {{ t('placeholder.lineCount', { count: lineCount }) }}
            </span>
            <div class="tooltip tooltip-left" :data-tip="t('placeholder.inputFormat')">
              <a
                :href="CONTENT_PLACEHOLDER_HELP_URL"
                target="_blank"
                rel="noopener noreferrer"
                class="btn btn-ghost btn-xs btn-square text-info"
                :aria-label="t('placeholder.inputFormat')"
              >
                <CircleHelp class="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>

        <div class="shrink-0 mb-1 space-y-0.5 text-xs text-base-content/60">
          <p>{{ t('placeholder.textModeHint') }}</p>
          <p class="flex items-start gap-1">
            <Scale class="w-3.5 h-3.5 mt-0.5 shrink-0" />
            {{ t('placeholder.weightFormat') }}
          </p>
          <p class="flex items-start gap-1">
            <ListFilter class="w-3.5 h-3.5 mt-0.5 shrink-0" />
            {{ t('placeholder.conditionHint') }}
          </p>
        </div>

        <textarea
          ref="textareaRef"
          v-model="textContent"
          class="textarea textarea-bordered flex-1 min-h-40 font-mono text-sm resize-none w-full"
          :placeholder="t('placeholder.textareaPlaceholder')"
          @keydown.ctrl.enter="handleCtrlEnter"
        />
      </div>

      <div v-if="hasErrors" class="alert alert-error shrink-0">
        <TriangleAlert class="w-5 h-5 shrink-0" />
        <div>
          <div class="font-semibold">{{ t('placeholder.hasErrorTitle') }}</div>
          <div class="text-sm">{{ t('placeholder.hasErrorBody', { count: errorCount }) }}</div>
          <div class="text-sm">{{ t('placeholder.errorLines', { lines: errorLinesLabel }) }}</div>
        </div>
      </div>
    </div>
  </BaseEditDialog>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, toRef } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { CircleHelp, FileText, ListFilter, ListOrdered, Scale, TriangleAlert } from '@lucide/vue'
  import type { WeightValuesArrayType } from '@/types/OmikujiData'
  import { CONTENT_PLACEHOLDER_HELP_URL } from '@/editor/constants/docsUrl'
  import BaseEditDialog from '@/editor/parts/BaseEditDialog.vue'
  import { usePlaceholderTextMode } from './composables/usePlaceholderTextMode'

  // エラー行の番号は、長くなりすぎないよう先頭からこの件数まで表示する
  const MAX_ERROR_LINES_SHOWN = 10

  const { t } = useI18n()
  const props = defineProps<{ initialValues: WeightValuesArrayType }>()
  const emit = defineEmits<{ save: [values: WeightValuesArrayType] }>()

  const baseDialog = ref<InstanceType<typeof BaseEditDialog> | null>(null)
  const textareaRef = ref<HTMLTextAreaElement | null>(null)
  const {
    textContent,
    lineCount,
    hasErrors,
    errorCount,
    errorLineNumbers,
    canSave,
    initializeText,
    convertTextToValues,
  } = usePlaceholderTextMode(toRef(props, 'initialValues'))

  const errorLinesLabel = computed(() => {
    const shown = errorLineNumbers.value.slice(0, MAX_ERROR_LINES_SHOWN).join(', ')
    return errorLineNumbers.value.length > MAX_ERROR_LINES_SHOWN ? `${shown} …` : shown
  })

  // 保存ボタンは、エラーがある間は無効(canSave)なので、ここでは判定しない
  const handleSave = () => emit('save', convertTextToValues())

  const handleCtrlEnter = () => {
    if (!canSave.value) return
    handleSave()
    baseDialog.value?.close()
  }

  const open = async () => {
    initializeText()
    baseDialog.value?.showModal()
    await nextTick()
    textareaRef.value?.focus()
  }
</script>
