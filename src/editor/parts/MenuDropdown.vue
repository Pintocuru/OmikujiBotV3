<!-- src/editor/parts/MenuDropdown.vue -->
<template>
  <div class="dropdown dropdown-end">
    <label tabindex="0" class="btn btn-ghost btn-sm btn-square" role="button" :aria-label="t('common.actions.menu')">
      <Menu class="w-4 h-4" />
    </label>
    <ul
      tabindex="0"
      class="dropdown-content z-1 menu p-2 shadow bg-base-100 text-base-content rounded-box"
      :class="showJson ? 'w-44' : 'w-32'"
    >
      <li v-for="item in items" :key="item.action">
        <button
          type="button"
          class="text-sm"
          :class="item.action === 'delete' ? 'text-error' : 'text-base-content'"
          :disabled="item.action === 'delete' && disableDelete"
          @click="run(item.action)"
        >
          <component :is="resolveLucideIcon(actionIcons[item.action])" class="w-4 h-4" />
          {{ t(`common.actions.${item.action}`) }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Menu } from '@lucide/vue'
  import { resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'
  import { actionIcons } from '@/editor/parts/actionIcons'

  type MenuAction = 'duplicate' | 'copyJson' | 'pasteJson' | 'delete'

  const { t } = useI18n()

  const props = defineProps<{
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

  // 表示する項目(文言とアイコンは IconButton と同じ common.actions / actionIcons を使う)
  const items = computed<{ action: MenuAction }[]>(() => [
    { action: 'duplicate' },
    ...(props.showJson ? [{ action: 'copyJson' as const }, { action: 'pasteJson' as const }] : []),
    { action: 'delete' },
  ])

  // daisyUI の dropdown はフォーカスで開く。行の削除・複製で DOM が再利用されると
  // フォーカスが残ってポップアップが開いたままになるため、実行前に blur して閉じる
  const run = (action: MenuAction) => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    if (action === 'duplicate') emit('duplicate')
    else if (action === 'delete') emit('delete')
    else if (action === 'copyJson') emit('copyJson')
    else emit('pasteJson')
  }
</script>
