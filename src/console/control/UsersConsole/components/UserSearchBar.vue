<!-- src/console/control/UsersConsole/components/UserSearchBar.vue -->
<!-- 検索・件数・表示項目 (テーブルの列の表示切替) -->
<template>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <label class="input input-sm input-bordered flex w-48 items-center gap-2">
      <Search class="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
      <input v-model="query" type="search" class="grow" :aria-label="t('usersConsole.toolbox.searchLabel')" />
    </label>
    <div class="flex items-center gap-2">
      <!-- 表示項目 -->
      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          class="btn btn-sm btn-secondary btn-circle tooltip"
          :data-tip="t('usersConsole.toolbox.columns')"
          :aria-label="t('usersConsole.toolbox.columns')"
        >
          <Columns3 class="h-4 w-4" />
        </button>
        <ul tabindex="0" class="menu dropdown-content z-20 w-56 rounded-box bg-base-100 p-2 shadow-lg">
          <li class="menu-title">{{ t('usersConsole.toolbox.columns') }}</li>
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

      <!-- 人数表示 -->
      <span class="inline-flex items-center gap-1 text-xs opacity-60">
        <Users class="h-3.5 w-3.5" aria-hidden="true" />
        {{ shown }} / {{ total }}
      </span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { Columns3, Search, Users } from '@lucide/vue'
  import type { UserColumnKey } from '@/console/types'
  import { USER_COLUMN_KEYS } from '../scripts/usersConsoleView'

  const { t } = useI18n()

  const props = defineProps<{
    shown: number
    total: number
    columns: Record<UserColumnKey, boolean>
    showTeamColumn: boolean
  }>()

  const emit = defineEmits<{
    setColumn: [key: UserColumnKey, visible: boolean]
  }>()

  const query = defineModel<string>('query', { required: true })

  // 表示項目の選択肢。ユーザー列は常時表示なので、チェックボックスは無効表示にする
  const columnOptions = computed(() =>
    USER_COLUMN_KEYS.filter((key) => key !== 'team' || props.showTeamColumn).map((key) => ({
      key,
      label: t(`usersConsole.table.${key}`),
    }))
  )
</script>
