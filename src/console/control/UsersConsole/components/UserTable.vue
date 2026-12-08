<!-- src/console/control/UsersConsole/components/UserTable.vue -->
<template>
  <UserSearchBar
    v-model:query="query"
    :shown="users.length"
    :total="totalCount"
    :columns="columns"
    :showTeamColumn="teams.length > 0"
    @setColumn="(key, visible) => emit('setColumn', key, visible)"
  />
  <p v-if="users.length === 0" class="py-8 text-center opacity-60">{{ t('usersConsole.table.noMatch') }}</p>
  <div v-else class="overflow-x-auto">
    <table class="table table-sm table-fixed">
      <colgroup>
        <col class="w-10" />
        <col v-for="column in visibleColumns" :key="column.key" :class="column.widthClass" />
        <col class="w-10" />
      </colgroup>
      <thead>
        <tr>
          <th />
          <th v-for="column in visibleColumns" :key="column.key" :class="column.class">
            <button
              v-if="column.sortKey"
              type="button"
              class="inline-flex items-center gap-1"
              @click="emit('sort', column.sortKey)"
            >
              {{ column.label }}
              <component
                :is="sortIcon(column.sortKey)"
                class="h-3.5 w-3.5"
                :class="{ 'text-primary': sortKey === column.sortKey }"
              />
            </button>
            <span v-else>{{ column.label }}</span>
          </th>
          <th />
        </tr>
      </thead>
      <tbody>
        <UserRow
          v-for="(user, index) in users"
          :key="user.userId"
          :user="user"
          :teams="teams"
          :teamLabel="teamLabel"
          :winner="winner"
          :winnerEnabled="winnerEnabled"
          :pinned="pinnedIds.has(user.userId)"
          :hidden="hiddenIds.has(user.userId)"
          :columns="effectiveColumns"
          :now="now"
          :menuTop="index >= users.length - 2"
          @addScore="(userId, delta) => emit('addScore', userId, delta)"
          @setScore="(userId, score) => emit('setScore', userId, score)"
          @setTeam="(userId, team) => emit('setTeam', userId, team)"
          @togglePin="(userId) => emit('togglePin', userId)"
          @toggleHidden="(userId) => emit('toggleHidden', userId)"
          @declareUserWinner="(userId) => emit('declareUserWinner', userId)"
          @remove="(userId) => emit('remove', userId)"
          @edit="(userId) => emit('edit', userId)"
        />
      </tbody>
    </table>
  </div>
</template>

<script setup lang="ts">
  import { computed, onBeforeUnmount, ref } from 'vue'
  import { useI18n } from 'vue-i18n'
  import type { UserListItemType, WinnerType } from '@/types/api'
  import type { DaisyUIColorType } from '@/types/core'
  import type { UserColumnKey, UserSortDirection, UserSortKey } from '@/console/types'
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
      columns: Record<UserColumnKey, boolean>
      pinnedIds: ReadonlySet<string>
      hiddenIds: ReadonlySet<string>
      winner?: WinnerType | null
      winnerEnabled?: boolean
    }>(),
    { winner: null, winnerEnabled: false }
  )

  const query = defineModel<string>('query', { required: true })

  const emit = defineEmits<{
    sort: [key: UserSortKey]
    setColumn: [key: UserColumnKey, visible: boolean]
    addScore: [userId: string, delta: number]
    setScore: [userId: string, score: number]
    setTeam: [userId: string, team: DaisyUIColorType | null]
    togglePin: [userId: string]
    toggleHidden: [userId: string]
    declareUserWinner: [userId: string]
    remove: [userId: string]
    edit: [userId: string]
  }>()

  // 相対時刻 (○分前) を進めるための現在時刻。3秒ごとの自動更新に加えて、ここでも進める
  const now = ref(Date.now())
  const nowTimer = setInterval(() => {
    now.value = Date.now()
  }, 15_000)
  onBeforeUnmount(() => clearInterval(nowTimer))

  // チーム区分がないときは、チームの列を出さない (設定で表示になっていても)
  const effectiveColumns = computed<Record<UserColumnKey, boolean>>(() => ({
    ...props.columns,
    team: props.columns.team && props.teams.length > 0,
  }))

  interface ColumnDef {
    key: UserColumnKey
    sortKey: UserSortKey | null
    label: string
    class?: string
    widthClass?: string
  }

  const allColumns = computed<ColumnDef[]>(() => [
    { key: 'user', sortKey: 'name', label: t('usersConsole.table.user') },
    { key: 'team', sortKey: 'team', label: t('usersConsole.table.team'), widthClass: 'w-44' },
    { key: 'score', sortKey: 'score', label: t('usersConsole.table.score'), class: 'text-right', widthClass: 'w-60' },
    { key: 'gift', sortKey: 'gift', label: t('usersConsole.table.gift'), class: 'text-right', widthClass: 'w-24' },
    { key: 'time', sortKey: 'recent', label: t('usersConsole.table.time'), widthClass: 'w-20' },
    { key: 'latestComment', sortKey: null, label: t('usersConsole.table.latestComment'), widthClass: 'w-48' },
  ])

  const visibleColumns = computed(() => allColumns.value.filter((column) => effectiveColumns.value[column.key]))

  const sortIcon = (key: UserSortKey) =>
    props.sortKey !== key ? ArrowUpDown : props.sortDirection === 'asc' ? ArrowUp : ArrowDown
</script>
