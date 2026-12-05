<!-- src/console/control/UsersConsole/components/UserTable.vue -->
<template>
  <UserSearchBar v-model:query="query" :shown="users.length" :total="totalCount" />
  <p v-if="users.length === 0" class="py-8 text-center opacity-60">{{ t('usersConsole.table.noMatch') }}</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-sm">
      <thead>
        <tr>
          <th class="w-10" />
          <th>
            <button type="button" class="inline-flex items-center gap-1" @click="emit('sort', 'name')">
              {{ t('usersConsole.table.user') }}
              <component :is="sortIcon('name')" class="h-3.5 w-3.5" :class="{ 'text-primary': sortKey === 'name' }" />
            </button>
          </th>
          <th v-if="teams.length > 0">
            <button type="button" class="inline-flex items-center gap-1" @click="emit('sort', 'team')">
              {{ t('usersConsole.table.team') }}
              <component :is="sortIcon('team')" class="h-3.5 w-3.5" :class="{ 'text-primary': sortKey === 'team' }" />
            </button>
          </th>
          <th class="text-right">
            <button type="button" class="inline-flex items-center gap-1" @click="emit('sort', 'score')">
              {{ t('usersConsole.table.score') }}
              <component :is="sortIcon('score')" class="h-3.5 w-3.5" :class="{ 'text-primary': sortKey === 'score' }" />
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
          @addScore="(userId, delta) => emit('addScore', userId, delta)"
          @setScore="(userId, score) => emit('setScore', userId, score)"
          @setTeam="(userId, team) => emit('setTeam', userId, team)"
          @setPinned="(userId, pinned) => emit('setPinned', userId, pinned)"
          @remove="(userId) => emit('remove', userId)"
          @edit="(userId) => emit('edit', userId)"
        />
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import type { UserListItemType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserSortDirection, UserSortKey } from '@/console/types'
  import UserRow from './UserRow.vue'
  import UserSearchBar from './UserSearchBar.vue'
  import { ArrowDown, ArrowUp, ArrowUpDown } from '@lucide/vue'

  const { t } = useI18n()

  const props = defineProps<{
    users: UserListItemType[]
    teams: readonly DaisyUIColorType[]
    teamLabel: (team: DaisyUIColorType) => string
    sortKey: UserSortKey
    sortDirection: UserSortDirection
    totalCount: number
  }>()

  const query = defineModel<string>('query', { required: true })

  const emit = defineEmits<{
    sort: [key: UserSortKey]
    addScore: [userId: string, delta: number]
    setScore: [userId: string, score: number]
    setTeam: [userId: string, team: DaisyUIColorType | null]
    setPinned: [userId: string, pinned: boolean]
    remove: [userId: string]
    edit: [userId: string]
  }>()

  const sortIcon = (key: UserSortKey) =>
    props.sortKey !== key ? ArrowUpDown : props.sortDirection === 'asc' ? ArrowUp : ArrowDown
</script>
