<!-- src/editor/parts/ColorPicker/ColorAiPanel.vue -->
<template>
  <div class="flex flex-col gap-3">
    <p class="text-xs text-base-content/60">{{ t('editorUi.colorPicker.ai.description') }}</p>

    <!-- 1. 依頼文をコピー -->
    <section class="flex flex-col gap-2">
      <div class="flex items-center justify-between">
        <h4 class="text-sm font-bold">{{ t('editorUi.colorPicker.ai.step1') }}</h4>
        <button type="button" class="btn btn-sm" @click="copyPrompt">
          <Copy class="size-4" />
          {{ t('editorUi.colorPicker.ai.copyPrompt') }}
        </button>
      </div>
      <textarea
        class="textarea textarea-bordered w-full font-mono text-xs resize-none"
        rows="5"
        readonly
        :value="COLOR_AI_PROMPT"
        @focus="($event.target as HTMLTextAreaElement).select()"
      />
      <p class="text-xs text-base-content/60">{{ t('editorUi.colorPicker.ai.themeHint') }}</p>
    </section>

    <!-- 2. 回答を貼って適用 -->
    <section class="flex flex-col gap-2">
      <h4 class="text-sm font-bold">{{ t('editorUi.colorPicker.ai.step2') }}</h4>
      <textarea
        v-model="pasted"
        class="textarea textarea-bordered w-full font-mono text-xs resize-none"
        rows="4"
        placeholder='{"name":"#...","text":"#...","background":"#...","accent":"#..."}'
        @input="hasError = false"
        @keydown.ctrl.enter="apply"
      />
      <p v-if="hasError" class="text-xs text-error">{{ t('editorUi.colorPicker.ai.invalid') }}</p>
      <div class="flex justify-end">
        <button type="button" class="btn btn-sm btn-primary" :disabled="!pasted.trim()" @click="apply">
          {{ t('editorUi.colorPicker.ai.apply') }}
        </button>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
  import { ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Copy } from '@lucide/vue'
  import { notify } from '@/common/Notice/notify'
  import { COLOR_AI_PROMPT } from '@/editor/maps/parts/ColorPicker'
  import type { ColorSet } from './presets'
  import { parseAiColors } from './parseAiColors'

  const { t } = useI18n()

  const emit = defineEmits<{
    apply: [set: ColorSet]
  }>()

  const pasted = ref('')
  const hasError = ref(false)

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(COLOR_AI_PROMPT)
      notify.success(t('editorUi.colorPicker.ai.copied'))
    } catch {
      // コピーできない環境でも、上の欄を選択して手動でコピーできる
      notify.error(t('editorUi.colorPicker.ai.copyFailed'))
    }
  }

  const apply = () => {
    const set = parseAiColors(pasted.value)
    if (!set) {
      hasError.value = true
      return
    }
    emit('apply', set)
    pasted.value = ''
    hasError.value = false
  }
</script>
