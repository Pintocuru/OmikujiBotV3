<!-- src/editor/parts/MenuDropdown.vue -->
<template>
  <div class="dropdown dropdown-end">
    <label tabindex="0" class="btn btn-ghost btn-sm btn-square">
      <Menu class="w-4 h-4" />
    </label>
    <ul
      tabindex="0"
      class="dropdown-content z-1 menu p-2 shadow bg-base-100 text-base-content rounded-box"
      :class="showJson ? 'w-44' : 'w-32'"
    >
      <li>
        <button @click="run('duplicate')" class="text-sm text-base-content">
          <Copy class="w-4 h-4" />
          {{ t('editorUi.menu.duplicate') }}
        </button>
      </li>
      <template v-if="showJson">
        <li>
          <button @click="run('copyJson')" class="text-sm text-base-content">
            <ClipboardCopy class="w-4 h-4" />
            {{ t('editorUi.menu.copyJson') }}
          </button>
        </li>
        <li>
          <button @click="run('pasteJson')" class="text-sm text-base-content">
            <ClipboardPaste class="w-4 h-4" />
            {{ t('editorUi.menu.pasteJson') }}
          </button>
        </li>
      </template>
      <li>
        <button @click="run('delete')" class="text-sm text-error" :disabled="disableDelete">
          <Trash2 class="w-4 h-4" />
          {{ t('editorUi.menu.delete') }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Menu, Copy, Trash2, ClipboardCopy, ClipboardPaste } from '@lucide/vue'

  const { t } = useI18n()

  defineProps<{
    disableDelete?: boolean
    /** true なら、JSON コピー・貼り付けの項目を出す */
    showJson?: boolean
  }>()

  const emit = defineEmits<{
    duplicate: []
    delete: []
    copyJson: []
    pasteJson: []
  }>()

  // daisyUI の dropdown はフォーカスで開く。行の削除・複製で DOM が再利用されると
  // フォーカスが残ってポップアップが開いたままになるため、実行前に blur して閉じる
  const run = (event: 'duplicate' | 'delete' | 'copyJson' | 'pasteJson') => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    if (event === 'duplicate') emit('duplicate')
    else if (event === 'delete') emit('delete')
    else if (event === 'copyJson') emit('copyJson')
    else emit('pasteJson')
  }
</script>
