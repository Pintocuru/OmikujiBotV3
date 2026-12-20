<!-- src/editor/parts/MessageTextDialog/InlinePlaceholderDialog.vue -->
<!--
  簡易プレースホルダー入力ダイアログ
  << '候補1', '候補2', '候補3' >> 形式のテキストを生成して挿入する
-->
<template>
  <BaseDialog v-model:open="isOpen" :title="t('scenarioStep.inlinePh.title')" icon="Braces" size="xl">
    <div class="flex flex-col gap-3">
      <!-- 説明 -->
      <div class="alert alert-info text-xs py-2">
        <Info :size="14" />
        <span>
          {{ t('scenarioStep.inlinePh.descPre') }}<code class="font-mono">&lt;&lt; 'A', 'B' &gt;&gt;</code
          >{{ t('scenarioStep.inlinePh.descMid') }} <code class="font-mono">&lt;&lt;user&gt;&gt;</code
          >{{ t('scenarioStep.inlinePh.descPost') }}
        </span>
      </div>

      <!-- 候補リスト -->
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <span class="text-sm font-semibold">{{ t('scenarioStep.inlinePh.candidates') }}</span>
          <IconButton action="add" size="sm" variant="secondary" @click="addItem" />
        </div>

        <div class="flex flex-col gap-1.5 max-h-56 overflow-y-auto pr-1">
          <div v-for="(item, idx) in items" :key="idx" class="flex items-center gap-2 group">
            <span class="text-xs text-base-content/60 w-5 text-right shrink-0">{{ idx + 1 }}</span>
            <input
              v-model="items[idx]"
              type="text"
              class="input input-sm flex-1 font-mono text-sm"
              :placeholder="t('scenarioStep.inlinePh.candidatePlaceholder', { n: idx + 1, ph: '<<user>>' })"
              :autofocus="idx === 0"
              @keydown.enter="idx === items.length - 1 ? addItem() : undefined"
            />
            <IconButton
              action="delete"
              size="sm"
              circle
              class="opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shrink-0"
              :disabled="items.length <= 1"
              @click="removeItem(idx)"
            />
          </div>
        </div>
      </div>
    </div>

    <template #actions>
      <DialogActions
        :confirm-label="t('scenarioStep.common.insert')"
        :confirm-icon="CornerDownLeft"
        :confirm-disabled="!canInsert"
        @cancel="close"
        @confirm="insert"
      />
    </template>
  </BaseDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { ref, computed } from 'vue'
  import { CornerDownLeft, Info } from '@lucide/vue'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import IconButton from '@/editor/parts/IconButton.vue'
  import DialogActions from '@/editor/parts/DialogActions.vue'

  const { t } = useI18n()

  const emit = defineEmits<{ insert: [text: string] }>()

  const isOpen = ref(false)
  const items = ref<string[]>(['', ''])

  const open = () => {
    items.value = ['', '']
    isOpen.value = true
  }

  const close = () => {
    isOpen.value = false
  }

  const addItem = () => {
    items.value.push('')
  }

  const removeItem = (idx: number) => {
    if (items.value.length > 1) items.value.splice(idx, 1)
  }

  // 有効な候補（空文字除外）
  const validItems = computed(() => items.value.filter((s) => s.trim() !== ''))

  const canInsert = computed(() => validItems.value.length >= 1)

  // プレビュー: << '...', '...' >> 形式
  const preview = computed(() => {
    if (!canInsert.value) return ''
    if (validItems.value.length === 1) {
      // 候補が1つなら通常テキストとして返す
      return validItems.value[0]
    }
    const joined = validItems.value.map((s) => `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`).join(',\n  ')
    return `<<\n  ${joined}\n>>`
  })

  const insert = () => {
    if (!canInsert.value) return
    emit('insert', preview.value)
    close()
  }

  // 親から open() を呼べるよう公開
  defineExpose({ open })
</script>
