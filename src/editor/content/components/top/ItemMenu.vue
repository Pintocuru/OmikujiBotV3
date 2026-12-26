<!-- src/editor/content/components/top/ItemMenu.vue -->
<!-- TOPページのアイテム右端のハンバーガーメニュー。編集・複製・削除を emit する(実処理は親側) -->
<template>
  <div class="dropdown dropdown-end absolute right-1 top-1" @click.stop>
    <button
      tabindex="0"
      type="button"
      class="btn btn-xs btn-square tooltip tooltip-top opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity"
      :data-tip="t('topPage.itemMenu.open')"
      :aria-label="t('topPage.itemMenu.open')"
    >
      <Menu class="w-4 h-4" />
    </button>

    <ul
      tabindex="0"
      class="dropdown-content menu z-50 w-40 rounded-md border border-base-300 bg-base-200 text-base-content shadow-lg p-1"
    >
      <!-- 編集(ItemEditDialog を親で開く) -->
      <li>
        <button class="flex items-center gap-2 text-xs" @click="emit('edit')">
          <Pencil class="w-4 h-4" />
          {{ t('topPage.itemMenu.edit') }}
        </button>
      </li>

      <!-- 複製 -->
      <li>
        <button class="flex items-center gap-2 text-xs" @click="emit('duplicate')">
          <Copy class="w-4 h-4" />
          {{ t('common.actions.duplicate') }}
        </button>
      </li>

      <li class="menu-title p-0"><hr class="border-base-300" /></li>

      <!-- 削除 -->
      <li>
        <button
          class="flex items-center gap-2 text-xs text-error hover:bg-error hover:text-error-content"
          @click="emit('remove')"
        >
          <Trash2 class="w-4 h-4" />
          {{ t('common.actions.delete') }}
        </button>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Menu, Pencil, Copy, Trash2 } from '@lucide/vue'

  const { t } = useI18n()

  const emit = defineEmits<{
    edit: []
    duplicate: []
    remove: []
  }>()
</script>
