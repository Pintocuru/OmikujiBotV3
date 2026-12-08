// src/console/control/UsersConsole/composables/useUserListView.ts
// ユーザー一覧の見え方 (検索・チームでの絞り込み・並べ替え・表示項目・ピン留め・隠す)。
// データは持たず、表示する並びを作るだけ。見え方の設定は localStorage に保存する
import { computed, ref, watch, type Ref } from 'vue'
import type { UserListItemType } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import type { TeamFilter, UserColumnKey, UserSortKey } from '@/console/types'
import { defaultSortDirection, filterUsers, sortUsers } from '../scripts/usersConsole'
import {
  parseUsersConsoleViewSettings,
  serializeUsersConsoleViewSettings,
  setColumnVisible,
  toggleHiddenUser,
  togglePinnedUser,
  USERS_CONSOLE_VIEW_STORAGE_KEY,
  type UsersConsoleViewSettings,
} from '../scripts/usersConsoleView'

/** 前回の見え方の設定 (Chrome の localStorage。読めないときは既定値) */
const loadSettings = (): UsersConsoleViewSettings => {
  try {
    return parseUsersConsoleViewSettings(localStorage.getItem(USERS_CONSOLE_VIEW_STORAGE_KEY))
  } catch {
    return parseUsersConsoleViewSettings(null)
  }
}

export function useUserListView(users: Ref<UserListItemType[]>, teams: Ref<readonly DaisyUIColorType[]>) {
  const query = ref('')
  const teamFilter = ref<TeamFilter>('all')
  const settings = ref<UsersConsoleViewSettings>(loadSettings())

  watch(
    settings,
    (value) => {
      try {
        localStorage.setItem(USERS_CONSOLE_VIEW_STORAGE_KEY, serializeUsersConsoleViewSettings(value))
      } catch {
        // 保存できなくても、画面は使える
      }
    },
    { deep: true }
  )

  const sortKey = computed(() => settings.value.sortKey)
  const sortDirection = computed(() => settings.value.sortDirection)

  // 同じ列をもう一度選ぶと向きが逆になる。別の列を選ぶと、その列の既定の向きから始める
  const changeSort = (key: UserSortKey) => {
    if (settings.value.sortKey === key)
      settings.value = {
        ...settings.value,
        sortDirection: settings.value.sortDirection === 'asc' ? 'desc' : 'asc',
      }
    else settings.value = { ...settings.value, sortKey: key, sortDirection: defaultSortDirection(key) }
  }

  /** 並び順メニューからの選択。同じキーを選んでも向きは変えない */
  const selectSort = (key: UserSortKey) => {
    if (settings.value.sortKey !== key)
      settings.value = { ...settings.value, sortKey: key, sortDirection: defaultSortDirection(key) }
  }

  const toggleSortDirection = () => {
    settings.value = {
      ...settings.value,
      sortDirection: settings.value.sortDirection === 'asc' ? 'desc' : 'asc',
    }
  }

  const setColumn = (key: UserColumnKey, visible: boolean) => {
    settings.value = setColumnVisible(settings.value, key, visible)
  }

  const setTeamBarsOpen = (open: boolean) => {
    settings.value = { ...settings.value, teamBarsOpen: open }
  }

  const togglePinned = (userId: string) => {
    settings.value = togglePinnedUser(settings.value, userId)
  }

  const toggleHidden = (userId: string) => {
    settings.value = toggleHiddenUser(settings.value, userId)
  }

  const pinnedIds = computed(() => new Set(settings.value.pinnedUserIds))
  const hiddenIds = computed(() => new Set(settings.value.hiddenUserIds))

  // 使わなくなったチームで絞り込んだままにならないよう、「すべてのチーム」に戻す
  watch(teams, (value) => {
    if (teamFilter.value !== 'all' && !value.includes(teamFilter.value)) teamFilter.value = 'all'
  })

  // ピン留めは先頭、隠したユーザーは末尾 (sortUsers)
  const visibleUsers = computed(() =>
    sortUsers(
      filterUsers(users.value, { query: query.value, team: teamFilter.value }),
      settings.value.sortKey,
      settings.value.sortDirection,
      pinnedIds.value,
      hiddenIds.value
    )
  )

  return {
    query,
    teamFilter,
    settings,
    sortKey,
    sortDirection,
    pinnedIds,
    hiddenIds,
    changeSort,
    selectSort,
    toggleSortDirection,
    setColumn,
    setTeamBarsOpen,
    togglePinned,
    toggleHidden,
    visibleUsers,
  }
}
