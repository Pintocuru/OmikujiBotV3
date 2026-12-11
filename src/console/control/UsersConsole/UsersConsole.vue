<!-- src/console/control/UsersConsole/UsersConsole.vue -->
<!-- ユーザーの得点・チーム・ピン留め・優勝を操作する画面 (OBS の表示に反映される) -->
<template>
  <div class="flex flex-col">
    <!-- ツールバー -->
    <ConsoleToolbar
      v-model:autoRefresh="autoRefresh"
      :status="status"
      :lastLoadedAt="lastLoadedAt"
      @refresh="refresh"
    />

    <!-- 接続の状態表示 -->
    <StatusNotice :status="status" :errorMessage="errorMessage" />

    <main v-if="status === 'loading' || status === 'online'" class="mx-auto flex w-full max-w-6xl flex-col gap-3 p-4">
      <ErrorAlert v-if="actionError">{{ t('usersConsole.errors.action', { message: actionError }) }}</ErrorAlert>
      <ErrorAlert v-if="mockError">{{ usersDevMessages.mockError(mockError) }}</ErrorAlert>

      <!-- チームごとの得点 -->
      <TeamBars
        v-if="teamsReady && settings.columns.team"
        :totals="teamTotals"
        :teamLabel="teamLabel"
        :teamFilter="teamFilter"
        :open="settings.teamBarsOpen"
        :winner="winner"
        :winnerEnabled="winnerEnabled"
        @addTeamScore="addTeamScore"
        @filterTeam="teamFilter = $event"
        @declareWinner="declareTeamWinner"
        @editTeamSettings="teamNameDialog?.open()"
        @toggleOpen="setTeamBarsOpen(!settings.teamBarsOpen)"
      />

      <!-- 操作バー (ユーザー追加・記録してリセット・その他の操作) -->
      <UsersActions
        :addingMock="addingMock"
        :recordEnabled="settings.columns.score || settings.columns.team"
        @add="addManualUser"
        @reset="resetUserStats"
        @resetUsers="resetCommentUsers"
        @record="openScoreRecordDialog"
        @addMock="addMockUsersAndRefresh"
      />

      <!-- ユーザーリスト -->
      <p v-if="status === 'loading'" class="py-8 text-center">
        <span class="loading loading-spinner loading-md opacity-60" />
      </p>
      <p v-else-if="users.length === 0" class="py-8 text-center opacity-60">{{ t('usersConsole.table.noUsers') }}</p>
      <UserTable
        v-else
        :users="visibleUsers"
        :teams="teams"
        :teamLabel="teamLabel"
        v-model:query="query"
        :sortKey="sortKey"
        :sortDirection="sortDirection"
        :totalCount="users.length"
        :columns="settings.columns"
        :pinnedIds="pinnedIds"
        :hiddenIds="hiddenIds"
        :winner="winner"
        :winnerEnabled="winnerEnabled"
        @sort="changeSort"
        @setColumn="setColumn"
        @addScore="addScore"
        @setScore="setScore"
        @setTeam="setTeam"
        @togglePin="togglePinned"
        @toggleHidden="toggleHidden"
        @declareUserWinner="declareUserWinner"
        @remove="removeManualUser"
        @edit="openUserEditor"
      />
    </main>

    <!-- チーム名の編集ダイアログ -->
    <TeamNameDialog ref="teamNameDialog" :teamCount="teamCount" :teamLabel="teamLabel" @save="saveTeamSettings" />
    <UserBadgeTitleDialog ref="userBadgeTitleDialog" @save="updateUserAwards" />
    <ScoreRecordDialog
      ref="scoreRecordDialog"
      :saving="savingRecord"
      :error="recordError"
      :targetCount="recordTargetCount"
      :canSave="canSaveRecord"
      @save="handleSaveRecord"
    />
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, onMounted, ref } from 'vue'
  import ConsoleToolbar from '@/console/common/components/ConsoleToolbar.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import StatusNotice from '@/console/common/components/StatusNotice.vue'
  import { userStatsApi } from '@/manager/services/userStatsApi'
  import { API_VERSION } from '@/version'
  import { useMockUsers } from './composables/useMockUsers'
  import { useTeamSettings } from './composables/useTeamSettings'
  import { loadRecordTitleSuggestion } from './composables/useRecordTitleSuggestion'
  import { useUserListView } from './composables/useUserListView'
  import { useUsersConsole } from './composables/useUsersConsole'
  import { usersDevMessages } from './maps/UsersDevMessageMap'
  import { buildTeamTotals } from './scripts/usersConsole'
  import TeamBars from './components/TeamBars.vue'
  import TeamNameDialog from './components/TeamNameDialog.vue'
  import UserBadgeTitleDialog from './components/UserBadgeTitleDialog.vue'
  import ScoreRecordDialog from './components/ScoreRecordDialog.vue'
  import UsersActions from './components/UsersActions.vue'
  import UserTable from './components/UserTable.vue'

  const { t } = useI18n()

  const {
    users,
    teamScores,
    recordTargetCount,
    winner,
    status,
    errorMessage,
    actionError,
    recordError,
    lastLoadedAt,
    autoRefresh,
    refresh,
    addScore,
    addTeamScore,
    setScore,
    setTeam,
    updateUserAwards,
    resetUserStats,
    saveScoreRecord,
    addManualUser,
    removeManualUser,
    resetCommentUsers,
    declareTeamWinner,
    declareUserWinner,
  } = useUsersConsole()

  // 開発サーバー専用: テスト用のユーザーを追加して、画面を取り直す
  const { adding: addingMock, mockError, addMockUsers } = useMockUsers()
  const addMockUsersAndRefresh = async () => {
    if (await addMockUsers()) await refresh()
  }

  // チームの数 (0 = チーム区分なし)
  const { teamCount, teams, teamLabel, ready: teamsReady, saveSettings } = useTeamSettings()
  const {
    query,
    teamFilter,
    settings,
    sortKey,
    sortDirection,
    pinnedIds,
    hiddenIds,
    changeSort,
    setColumn,
    setTeamBarsOpen,
    togglePinned,
    toggleHidden,
    visibleUsers,
  } = useUserListView(users, teams)

  // 接続先の API が優勝宣言 (declare-winner) を持たないときは、優勝ボタンを出さない
  const winnerEnabled = ref(false)
  onMounted(async () => {
    const version = await userStatsApi.getApiVersion()
    winnerEnabled.value = version !== null && version >= API_VERSION
  })

  // 保存はチーム数とチーム名を1回で送る。失敗したら、画面上部に出す
  const saveTeamSettings = async (settings: Parameters<typeof saveSettings>[0]) => {
    const error = await saveSettings(settings)
    if (error) actionError.value = error
  }

  const teamNameDialog = ref<InstanceType<typeof TeamNameDialog>>()
  const userBadgeTitleDialog = ref<InstanceType<typeof UserBadgeTitleDialog>>()
  const scoreRecordDialog = ref<InstanceType<typeof ScoreRecordDialog>>()
  const savingRecord = ref(false)

  // 前回のタイトルの番号を +1 した値を入れて開く (取得に失敗しても、空のタイトルで開く)
  // 前回の失敗が残ったまま開かないよう、エラーは開くときに消す
  const openScoreRecordDialog = async () => {
    recordError.value = ''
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

  const openUserEditor = (userId: string) => {
    const user = users.value.find((u) => u.userId === userId)
    if (user) userBadgeTitleDialog.value?.open(user)
  }

  const teamTotals = computed(() => buildTeamTotals(users.value, teams.value, teamScores.value))

  // 記録できるのは、得点・チームのあるユーザーか、チーム得点があるときだけ (サーバーのガードと同条件)
  const canSaveRecord = computed(
    () => recordTargetCount.value > 0 || Object.values(teamScores.value).some((score) => score)
  )
</script>
