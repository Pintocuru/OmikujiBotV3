<!-- src/editor/parts/MenuDropdown.vue -->
<template>
  <div class="dropdown dropdown-end">
    <label tabindex="0" class="btn btn-ghost btn-sm btn-square">
      <Menu class="w-4 h-4" />
    </label>
    <ul tabindex="0" class="dropdown-content z-1 menu p-2 shadow bg-base-100 text-base-content rounded-box w-32">
      <li>
        <button @click="onDuplicate" class="text-sm text-base-content">
          <Copy class="w-4 h-4" />
          {{ t('editorUi.menu.duplicate') }}
        </button>
      </li>
      <li>
        <button @click="onDelete" class="text-sm text-error" :disabled="disableDelete">
          <Trash2 class="w-4 h-4" />
          {{ t('editorUi.menu.delete') }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Menu, Copy, Trash2 } from '@lucide/vue'

  const { t } = useI18n()

  defineProps<{
    disableDelete?: boolean
  }>()

  const emit = defineEmits<{
    duplicate: []
    delete: []
  }>()

  // daisyUI の dropdown はフォーカスで開く。行の削除・複製で DOM が再利用されると
  // フォーカスが残ってポップアップが開いたままになるため、実行前に blur して閉じる
  const closeDropdown = () => {
    ;(document.activeElement as HTMLElement | null)?.blur()
  }

  const onDuplicate = () => {
    closeDropdown()
    emit('duplicate')
  }

  const onDelete = () => {
    closeDropdown()
    emit('delete')
  }
</script>
