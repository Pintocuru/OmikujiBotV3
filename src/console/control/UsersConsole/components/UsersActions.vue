<!-- src/console/control/UsersConsole/components/UsersActions.vue -->
<!-- 操作バー: ユーザーの追加 / 記録してリセット / その他の操作 (メニュー) -->
<!-- よく使う「記録してリセット」だけを出し、項目を選ぶリセットや一覧の消去はメニューにまとめる -->
<template>
  <div class="flex flex-wrap items-center gap-2 rounded-box bg-base-200 p-3">
    <!-- 手動でユーザーを追加 (コメントしない ROM 勢など) -->
    <UserPlus class="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
    <input
      v-model="newUserName"
      type="text"
      :maxlength="MANUAL_USER_NAME_MAX"
      :placeholder="t('usersConsole.actions.placeholder')"
      :aria-label="t('usersConsole.actions.placeholder')"
      class="input input-sm input-bordered w-56"
      @keydown.enter="onEnter($event, addUser)"
    />
    <button
      class="btn btn-sm btn-neutral btn-square"
      :disabled="newUserName.trim() === ''"
      :aria-label="t('usersConsole.common.add')"
      :title="t('usersConsole.common.add')"
      @click="addUser"
    >
      <Plus class="h-4 w-4" />
    </button>

    <div class="ml-auto flex items-center gap-2">
      <button class="btn btn-sm btn-primary" @click="emit('record')">
        {{ t('usersConsole.scoreRecord.button') }}
      </button>

      <!-- その他の操作 -->
      <div class="dropdown dropdown-end">
        <button
          type="button"
          tabindex="0"
          class="btn btn-sm btn-ghost btn-square"
          :aria-label="t('usersConsole.actions.menu')"
          :title="t('usersConsole.actions.menu')"
        >
          <Ellipsis class="h-4 w-4" />
        </button>
        <ul tabindex="0" class="menu dropdown-content z-20 w-72 rounded-box bg-base-100 p-2 shadow-lg">
          <li class="menu-title">{{ t('usersConsole.reset.title') }}</li>
          <li>
            <button type="button" @click="run(() => usersResetDialog?.open())">
              {{ t('usersConsole.reset.menu') }}
            </button>
          </li>
          <li class="menu-title mt-1">{{ t('usersConsole.actions.listTitle') }}</li>
          <li>
            <button type="button" class="text-warning" @click="run(confirmResetUsers)">
              {{ t('usersConsole.actions.reset') }}
            </button>
          </li>
          <!-- 開発サーバー専用: 開発サーバーにはコメントが来ないので、空にしたあとはここからユーザーを増やす -->
          <li v-if="isDev">
            <button
              type="button"
              :disabled="addingMock"
              :title="usersDevMessages.mockTitle"
              @click="run(() => emit('addMock'))"
            >
              {{ usersDevMessages.mock }}
            </button>
          </li>
          <li class="menu-title mt-1">{{ t('usersConsole.actions.displayTitle') }}</li>
          <li v-for="column in columnOptions" :key="column.key">
            <label class="flex items-center gap-2" :class="column.key === 'user' ? 'opacity-50' : ''">
              <input
                type="checkbox"
                class="checkbox checkbox-sm"
                :checked="columns[column.key]"
                :disabled="column.key === 'user'"
                @change="onColumnChange(column.key, $event)"
              />
              {{ column.label }}
            </label>
          </li>
          <li class="menu-title mt-1">{{ t('usersConsole.actions.sortTitle') }}</li>
          <li v-for="option in sortOptions" :key="option.key">
            <button type="button" :aria-pressed="sortKey === option.key" @click="emit('selectSort', option.key)">
              <Check v-if="sortKey === option.key" class="h-4 w-4" />
              <span v-else class="h-4 w-4" />
              {{ option.label }}
            </button>
          </li>
          <li>
            <button type="button" @click="emit('toggleSortDirection')">
              <ArrowUp v-if="sortDirection === 'asc'" class="h-4 w-4" />
              <ArrowDown v-else class="h-4 w-4" />
              {{
                sortDirection === 'asc'
                  ? t('usersConsole.actions.directionAsc')
                  : t('usersConsole.actions.directionDesc')
              }}
            </button>
          </li>
        </ul>
      </div>
    </div>
  </div>

  <UsersResetDialog ref="usersResetDialog" @reset="emit('reset', $event)" />
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, ref } from 'vue'
  import { ArrowDown, ArrowUp, Check, Ellipsis, Plus, UserPlus } from '@lucide/vue'
  import type { UserColumnKey, UserSortDirection, UserSortKey } from '@/console/types'
  import { USER_COLUMN_KEYS } from '../scripts/usersConsoleView'
  import { dialog } from '@/common/Dialog/dialogState'
  import { isDev } from '@/common/AppEnv'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { MANUAL_USER_NAME_MAX, type UserStatsResetTargetType } from '@/types/api'
  import { usersDevMessages } from '../maps/UsersDevMessageMap'
  import UsersResetDialog from './UsersResetDialog.vue'

  const { t } = useI18n()

  const props = defineProps<{
    addingMock: boolean
    columns: Record<UserColumnKey, boolean>
    showTeamColumn: boolean
    sortKey: UserSortKey
    sortDirection: UserSortDirection
  }>()
  const emit = defineEmits<{
    add: [userName: string]
    reset: [targets: UserStatsResetTargetType[]]
    resetUsers: []
    record: []
    addMock: []
    setColumn: [key: UserColumnKey, visible: boolean]
    selectSort: [key: UserSortKey]
    toggleSortDirection: []
  }>()

  // 表示項目の選択肢。ユーザー列は常時表示なので、チェックボックスは無効表示にする
  const columnOptions = computed(() =>
    USER_COLUMN_KEYS.filter((key) => key !== 'team' || props.showTeamColumn).map((key) => ({
      key,
      label: t(`usersConsole.table.${key}`),
    }))
  )

  const sortOptions = computed<{ key: UserSortKey; label: string }[]>(() =>
    (
      [
        { key: 'recent', label: t('usersConsole.actions.sort.recent') },
        { key: 'name', label: t('usersConsole.actions.sort.name') },
        { key: 'team', label: t('usersConsole.actions.sort.team') },
        { key: 'score', label: t('usersConsole.actions.sort.score') },
        { key: 'gift', label: t('usersConsole.actions.sort.gift') },
      ] as { key: UserSortKey; label: string }[]
    ).filter((option) => option.key !== 'team' || props.showTeamColumn)
  )

  const onColumnChange = (key: UserColumnKey, event: Event) => {
    emit('setColumn', key, (event.target as HTMLInputElement).checked)
  }

  const newUserName = ref('')
  const usersResetDialog = ref<InstanceType<typeof UsersResetDialog>>()

  const addUser = () => {
    const name = newUserName.value.trim()
    if (name === '') return
    newUserName.value = ''
    emit('add', name)
  }

  /** メニューの項目を選んだら、メニューを閉じてから実行する (フォーカスが外れると dropdown は閉じる) */
  const run = (action: () => void | Promise<void>) => {
    ;(document.activeElement as HTMLElement | null)?.blur()
    void action()
  }

  const confirmResetUsers = async () => {
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: t('usersConsole.confirm.resetTitle'),
      text: t('usersConsole.confirm.resetText'),
      confirmLabel: t('usersConsole.confirm.resetButton'),
    })
    if (confirmed) emit('resetUsers')
  }
</script>
