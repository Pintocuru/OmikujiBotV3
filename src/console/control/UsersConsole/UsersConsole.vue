<!-- src/console/control/UsersConsole/UsersConsole.vue -->
<!-- ユーザーの得点・チーム・ピン留めを操作する画面 (OBS の表示に反映される) -->
<!-- 画面の部品: UsersToolbar / StatusNotice / TeamBars / UsersToolbox / UsersActions / UserTable。ここは組み立てと状態の受け渡しだけ -->
<template>
  <div class="flex flex-col">
    <!-- ツールバー -->
    <UsersToolbar v-model:autoRefresh="autoRefresh" :status="status" :lastLoadedAt="lastLoadedAt" @refresh="refresh" />

    <!-- 接続の状態表示 -->
    <StatusNotice :status="status" :errorMessage="errorMessage" />

    <main v-if="status === 'loading' || status === 'online'" class="mx-auto flex w-full max-w-6xl flex-col gap-3 p-4">
      <div v-if="actionError" class="alert alert-error py-2 text-sm">
        <span class="break-all">{{ usersMessages.errors.action(actionError) }}</span>
      </div>

      <div v-if="mockError" class="alert alert-error py-2 text-sm">
        <span class="break-all">{{ usersMessages.errors.mock(mockError) }}</span>
      </div>

      <!-- ツールボックス -->
      <UsersToolbox
        v-if="teamSettingsReady"
        v-model:query="query"
        v-model:sortKey="sortKey"
        v-model:scoreStep="scoreStep"
        :visibleCount="visibleUsers.length"
        :totalCount="users.length"
        @editTeamSettings="teamNameDialog?.open()"
      />

      <!-- チームごとの得点 -->
      <TeamBars
        v-if="teams.length > 0"
        :totals="teamTotals"
        :teamLabel="teamLabel"
        :teamFilter="teamFilter"
        :step="scoreStep"
        @filterTeam="teamFilter = $event"
        @addTeamScore="addTeamScore"
        @addMemberScore="addTeamMemberScore"
      />

      <!-- 操作バー (ユーザー追加・記録してリセット・その他の操作) -->
      <UsersActions
        :addingMock="addingMock"
        @add="addManualUser"
        @reset="resetUserStats"
        @resetUsers="resetCommentUsers"
        @record="openScoreRecordDialog"
        @addMock="addMockUsersAndRefresh"
      />

      <!-- ユーザーリスト -->
      <p v-if="status === 'loading'" class="py-8 text-center opacity-60">{{ usersMessages.table.loading }}</p>
      <p v-else-if="users.length === 0" class="py-8 text-center opacity-60">{{ usersMessages.table.noUsers }}</p>
      <UserTable
        v-else
        :users="visibleUsers"
        :teams="teams"
        :teamLabel="teamLabel"
        :step="scoreStep"
        @addScore="addScore"
        @setScore="setScore"
        @setTeam="setTeam"
        @setPinned="setPinned"
        @remove="removeManualUser"
        @edit="openUserEditor"
      />
    </main>

    <!-- チーム名の編集ダイアログ -->
    <TeamNameDialog ref="teamNameDialog" :teamCount="teamCount" :teams="teams" :teamLabel="teamLabel" @save="saveTeamSettings" />
    <UserBadgeTitleDialog ref="userBadgeTitleDialog" :user="editingUser" @save="updateUserAwards" />
    <ScoreRecordDialog ref="scoreRecordDialog" :saving="savingRecord" :error="actionError" @save="handleSaveRecord" />
  </div>
</template>

<script setup lang="ts">
  import { computed, nextTick, ref, watch } from 'vue'
  import type { UserListItemType } from '@/types/api'
  import type { TeamFilter, UserSortKey } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import { useMockUsers } from './composables/useMockUsers'
  import { useTeamSettings } from './composables/useTeamSettings'
  import { loadRecordTitleSuggestion } from './composables/useRecordTitleSuggestion'
  import { useUsersConsole } from './composables/useUsersConsole'
  import { usersMessages } from './maps/UsersMessageMap'
  import { buildTeamTotals, filterUsers, sortUsers } from './scripts/usersConsole'
  import TeamBars from './components/TeamBars.vue'
  import TeamNameDialog from './components/TeamNameDialog.vue'
  import UserBadgeTitleDialog from './components/UserBadgeTitleDialog.vue'
  import ScoreRecordDialog from './components/ScoreRecordDialog.vue'
  import UsersActions from './components/UsersActions.vue'
  import UserTable from './components/UserTable.vue'
  import UsersToolbar from './components/UsersToolbar.vue'
  import UsersToolbox from './components/UsersToolbox.vue'

  const {
    users,
    teamScores,
    status,
    errorMessage,
    actionError,
    lastLoadedAt,
    autoRefresh,
    refresh,
    addScore,
    addTeamScore,
    addTeamMemberScore,
    setScore,
    setTeam,
    setPinned,
    updateUserAwards,
    resetUserStats,
    saveScoreRecord,
    addManualUser,
    removeManualUser,
    resetCommentUsers,
  } = useUsersConsole()

  // 開発サーバー専用: テスト用のユーザーを追加して、画面を取り直す
  const { adding: addingMock, mockError, addMockUsers } = useMockUsers()
  const addMockUsersAndRefresh = async () => {
    if (await addMockUsers()) await refresh()
  }

  const query = ref('')
  const sortKey = ref<UserSortKey>('recent')
  const teamFilter = ref<TeamFilter>('all')
  const scoreStep = ref<number>(1) // 各ユーザーの −/+ ボタンで加減する点

  // チームの数 (0 = チーム区分なし)。使わなくなったチームで絞り込んだままにならないよう、「すべてのチーム」に戻す
  const { teamCount, teams, teamLabel, saveTeamNames, ready: teamSettingsReady } = useTeamSettings()
  watch(teams, (value) => {
    if (teamFilter.value !== 'all' && teamFilter.value !== 'none' && !value.includes(teamFilter.value))
      teamFilter.value = 'all'
    if (value.length === 0) teamFilter.value = 'all'
  })

  const saveTeamSettings = async (settings: { teamCount: typeof teamCount.value; names: Partial<Record<DaisyUIColorType, string>> }) => {
    teamCount.value = settings.teamCount
    await saveTeamNames(settings.names)
  }

  // チーム名 (チーム色の名前は出さず、「チーム1」や、付けた名前を表示する)
  const teamNameDialog = ref<InstanceType<typeof TeamNameDialog>>()
  const userBadgeTitleDialog = ref<InstanceType<typeof UserBadgeTitleDialog>>()
  const scoreRecordDialog = ref<InstanceType<typeof ScoreRecordDialog>>()
  const savingRecord = ref(false)

  // 前回のタイトルの番号を +1 した値を入れて開く (取得に失敗しても、空のタイトルで開く)
  const openScoreRecordDialog = async () => {
    scoreRecordDialog.value?.open(await loadRecordTitleSuggestion())
  }

  const handleSaveRecord = async (input: { title: string; description: string }) => {
    savingRecord.value = true
    try {
      if (await saveScoreRecord(input.title, input.description)) scoreRecordDialog.value?.close()
    } finally {
      savingRecord.value = false
    }
  }
  const editingUser = ref<UserListItemType | null>(null)

  const openUserEditor = (userId: string) => {
    editingUser.value = users.value.find((user) => user.userId === userId) ?? null
    void nextTick(() => userBadgeTitleDialog.value?.open())
  }

  // ピン留めしたユーザーは、どの並びでも先頭 (sortUsers)
  const visibleUsers = computed(() =>
    sortUsers(filterUsers(users.value, { query: query.value, team: teamFilter.value }), sortKey.value)
  )
  const teamTotals = computed(() => buildTeamTotals(users.value, teams.value, teamScores.value))
</script>
