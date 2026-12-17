<!-- src/console/log/GameLog/components/GameLogToolbar.vue -->
<!-- 3つのタブ共通のツールバー: 検索・件数 (絞り込み後 / 全件)・表示項目 (UsersConsole の UserSearchBar と同じ作り) -->
<template>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <label class="input input-sm input-bordered flex w-56 items-center gap-2">
      <Search class="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
      <input v-model="query" type="search" class="grow" :aria-label="t('gameLog.toolbar.searchLabel')" />
    </label>
    <div class="flex items-center gap-2">
      <!-- 表示項目 (タブごとに別々に覚える) -->
      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          class="btn btn-sm btn-secondary btn-circle tooltip"
          :data-tip="t('gameLog.toolbar.columns')"
          :aria-label="t('gameLog.toolbar.columns')"
        >
          <Columns3 class="h-4 w-4" />
        </button>
        <ul tabindex="0" class="menu dropdown-content z-20 w-56 rounded-box bg-base-100 p-2 shadow-lg">
          <li class="menu-title">{{ t('gameLog.toolbar.columns') }}</li>
          <li v-for="column in columnOptions" :key="column.key">
            <label class="flex items-center gap-2" :class="column.key === 'user' ? 'opacity-50' : ''">
              <input
                type="checkbox"
                class="checkbox checkbox-sm"
                :checked="columns[column.key]"
                :disabled="column.key === 'user'"
                @change="emit('setColumn', column.key, ($event.target as HTMLInputElement).checked)"
              />
              {{ column.label }}
            </label>
          </li>
        </ul>
      </div>

      <!-- 件数 (絞り込み後 / 全件) -->
      <span class="inline-flex items-center gap-1 text-xs opacity-60">
        <List class="h-3.5 w-3.5" aria-hidden="true" />
        {{ shown }} / {{ total }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Columns3, List, Search } from '@lucide/vue'

  const { t } = useI18n()

  defineProps<{
    shown: number
    total: number
    columns: Record<string, boolean>
    columnOptions: { key: string; label: string }[]
  }>()

  const emit = defineEmits<{
    setColumn: [key: string, visible: boolean]
  }>()

  const query = defineModel<string>('query', { required: true })
</script>
