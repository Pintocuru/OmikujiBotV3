<!-- src/editor/assets/characters/components/image/EmotionImageItem.vue -->
<template>
  <div class="flex flex-col gap-1">
    <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
      <label class="flex min-w-0 items-center gap-2">
        <Tag class="w-4 h-4 shrink-0 text-base-content/60" />
        <span class="shrink-0 text-xs text-base-content/60">{{ t('characterImage.item.label') }}</span>
        <input
          type="text"
          class="input input-xs flex-1 min-w-0"
          :placeholder="emotionKey"
          v-model="localName"
          @blur="emit('update:label', localName)"
        />
      </label>

      <label class="flex min-w-0 items-center gap-2">
        <Key class="w-4 h-4 shrink-0 text-base-content/60" />
        <span class="shrink-0 text-xs text-base-content/60">{{ t('characterImage.item.key') }}</span>
        <input
          type="text"
          class="input input-xs flex-1 min-w-0 font-mono"
          :class="{ 'input-error': keyError }"
          :disabled="keyLocked"
          v-model="localKey"
          @input="handleKeyInput"
          @blur="handleKeyBlur"
        />
      </label>
    </div>

    <p v-if="keyError" class="text-xs text-error">
      {{ t(KEY_ERROR_MESSAGES[keyError]) }}
    </p>
    <p v-else-if="keyLocked" class="text-xs text-base-content/60">{{ t('characterImage.item.keyLocked') }}</p>
    <p v-else-if="renamed" class="text-xs text-warning">{{ t('characterImage.item.keyRenamed') }}</p>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref, watch } from 'vue'
  import { Key, Tag } from '@lucide/vue'
  import type { EmotionKeyError } from './composables/emotionOperations'

  const { t } = useI18n()

  const props = defineProps<{
    emotionKey: string
    label: string
    /** キーを変更できないか (default は固定) */
    keyLocked?: boolean
    /** 保存すると、キーが変わるか */
    renamed?: boolean
    /** 入力されたキーの検証。問題なければ null */
    validateKey?: (key: string) => EmotionKeyError | null
  }>()

  const emit = defineEmits<{
    'update:label': [label: string]
    rename: [key: string]
  }>()

  const KEY_ERROR_MESSAGES: Record<EmotionKeyError, string> = {
    empty: 'characterImage.item.keyEmpty',
    numeric: 'characterImage.numericKeyError',
    invalidChar: 'characterImage.item.keyInvalidChar',
    duplicate: 'characterImage.item.keyDuplicate',
  }

  const localName = ref(props.label)

  watch(
    () => props.label,
    (val) => {
      localName.value = val
    }
  )

  // キー: 有効な入力だけを親(ドラフト)へ渡す。無効な入力は赤く表示し、フォーカスを外したら元のキーに戻す
  const localKey = ref(props.emotionKey)
  const keyError = ref<EmotionKeyError | null>(null)

  watch(
    () => props.emotionKey,
    (val) => {
      localKey.value = val
      keyError.value = null
    }
  )

  const handleKeyInput = () => {
    keyError.value = props.validateKey?.(localKey.value) ?? null
    if (!keyError.value) emit('rename', localKey.value.trim())
  }

  const handleKeyBlur = () => {
    if (!keyError.value) return
    localKey.value = props.emotionKey
    keyError.value = null
  }
</script>
