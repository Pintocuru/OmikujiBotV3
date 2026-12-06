// src/console/control/UsersConsole/composables/useUserListView.ts
// ユーザー一覧の見え方 (検索・チームでの絞り込み・並べ替え)。データは持たず、表示する並びを作るだけ
import { computed, ref, watch, type Ref } from 'vue'
import type { UserListItemType } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import type { TeamFilter, UserSortDirection, UserSortKey } from '@/console/types'
import { filterUsers, sortUsers } from '../scripts/usersConsole'

export function useUserListView(users: Ref<UserListItemType[]>, teams: Ref<readonly DaisyUIColorType[]>) {
  const query = ref('')
  const teamFilter = ref<TeamFilter>('all')
  const sortKey = ref<UserSortKey>('name')
  const sortDirection = ref<UserSortDirection>('asc')

  // 同じ列をもう一度選ぶと向きが逆になる。別の列を選ぶと、得点は高い順、それ以外は昇順から始める
  const changeSort = (key: UserSortKey) => {
    if (sortKey.value === key) sortDirection.value = sortDirection.value === 'asc' ? 'desc' : 'asc'
    else {
      sortKey.value = key
      sortDirection.value = key === 'score' ? 'desc' : 'asc'
    }
  }

  // 使わなくなったチームで絞り込んだままにならないよう、「すべてのチーム」に戻す
  watch(teams, (value) => {
    if (teamFilter.value !== 'all' && !value.includes(teamFilter.value)) teamFilter.value = 'all'
  })

  // ピン留めしたユーザーは、どの並びでも先頭 (sortUsers)
  const visibleUsers = computed(() =>
    sortUsers(
      filterUsers(users.value, { query: query.value, team: teamFilter.value }),
      sortKey.value,
      sortDirection.value
    )
  )

  return { query, teamFilter, sortKey, sortDirection, changeSort, visibleUsers }
}
