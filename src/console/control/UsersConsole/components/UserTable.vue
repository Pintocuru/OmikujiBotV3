<!-- src/console/control/UsersConsole/components/UserTable.vue -->
<template>
  <UserSearchBar v-model:query="query" :shown="users.length" :total="totalCount" />
  <p v-if="users.length === 0" class="py-8 text-center opacity-60">{{ t('usersConsole.table.noMatch') }}</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-sm">
      <thead>
        <tr>
          <th class="w-10" />
          <th v-for="column in columns" :key="column.key" :class="column.class">
            <button type="button" class="inline-flex items-center gap-1" @click="emit('sort', column.key)">
              {{ column.label }}
              <component
                :is="sortIcon(column.key)"
                class="h-3.5 w-3.5"
                :class="{ 'text-primary': sortKey === column.key }"
              />
            </button>
          </th>
          <th class="w-10" />
        </tr>
      </thead>
      <tbody>
        <UserRow
          v-for="user in users"
          :key="user.userId"
          :user="user"
          :teams="teams"
          :teamLabel="teamLabel"
          :winnerUserId="winnerUserId"
          :winnerEnabled="winnerEnabled"
          @addScore="(userId, delta) => emit('addScore', userId, delta)"
          @setScore="(userId, score) => emit('setScore', userId, score)"
          @setTeam="(userId, team) => emit('setTeam', userId, team)"
          @setPinned="(userId, pinned) => emit('setPinned', userId, pinned)"
          @declareUserWinner="(userId) => emit('declareUserWinner', userId)"
          @remove="(userId) => emit('remove', userId)"
          @edit="(userId) => emit('edit', userId)"
        />
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { UserListItemType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserSortDirection, UserSortKey } from '@/console/types'
  import UserRow from './UserRow.vue'
  import UserSearchBar from './UserSearchBar.vue'
  import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/vue'

  const { t } = useI18n()

  const props = withDefaults(
    defineProps<{
      users: UserListItemType[]
      teams: readonly DaisyUIColorType[]
      teamLabel: (team: DaisyUIColorType) => string
      sortKey: UserSortKey
      sortDirection: UserSortDirection
      totalCount: number
      winnerUserId?: string | null
      winnerEnabled?: boolean
    }>(),
    { winnerUserId: null, winnerEnabled: false }
  )

  const query = defineModel<string>('query', { required: true })

  const emit = defineEmits<{
    sort: [key: UserSortKey]
    addScore: [userId: string, delta: number]
    setScore: [userId: string, score: number]
    setTeam: [userId: string, team: DaisyUIColorType | null]
    setPinned: [userId: string, pinned: boolean]
    declareUserWinner: [userId: string]
    remove: [userId: string]
    edit: [userId: string]
  }>()

  // チーム区分がないときは、チームの列を出さない
  const columns = computed<{ key: UserSortKey; label: string; class?: string }[]>(() => [
    { key: 'name', label: t('usersConsole.table.user') },
    ...(props.teams.length > 0 ? [{ key: 'team' as const, label: t('usersConsole.table.team') }] : []),
    { key: 'score', label: t('usersConsole.table.score'), class: 'text-right' },
  ])

  const sortIcon = (key: UserSortKey) =>
    props.sortKey !== key ? ArrowUpDown : props.sortDirection === 'asc' ? ArrowUp : ArrowDown
</script>
