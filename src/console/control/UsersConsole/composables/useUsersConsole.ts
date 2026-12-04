// src/console/control/UsersConsole/composables/useUsersConsole.ts
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { userStatsApi } from '@/manager/services/userStatsApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import type { TeamScoresType, UserListItemType, UserStatsResetScopeType, UserStatsUpdateType } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import { applyBadgeDiff, type BadgeDiff } from '../scripts/badgeDiff'
import { buildTeamScoreUpdates, chunkUpdates } from '../scripts/usersConsole'
import { ConsoleStatus } from '@/console/types'

const REFRESH_INTERVAL_MS = 3000

/**
 * ユーザー操作画面のデータと操作
 * - 操作は、画面にすぐ反映 (楽観的更新) してからサーバーに送り、終わったら取り直して合わせる
 * - 操作を送っている間は、自動更新で画面を上書きしない
 */
export function useUsersConsole() {
  const users = ref<UserListItemType[]>([])
  const teamScores = ref<TeamScoresType>({}) // チーム自体の得点 (ユーザーに依らない)
  const status = ref<ConsoleStatus>('loading')
  const errorMessage = ref('') // 読み込みの失敗
  const actionError = ref('') // 操作の失敗 (画面は残したまま、メッセージだけ出す)
  const lastLoadedAt = ref(0)
  const autoRefresh = ref(true)

  let pending = 0
  let timer: ReturnType<typeof setInterval> | undefined

  const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

  const refresh = async () => {
    if (pending > 0) return
    try {
      const response = await userStatsApi.loadUsers()
      if (pending > 0) return // 取得中に操作が始まっていたら、古い内容で上書きしない
      users.value = response.users
      teamScores.value = response.teamScores
      status.value = 'online'
      errorMessage.value = ''
      lastLoadedAt.value = Date.now()
    } catch (error) {
      if (error instanceof ConnectionError) {
        status.value = 'offline'
      } else {
        status.value = 'error'
        errorMessage.value = messageOf(error)
      }
    }
  }

  /** 画面を先に変えて、サーバーに送る。失敗したら、サーバーの内容に戻す */
  const mutate = async (applyLocally: () => void, request: () => Promise<unknown>) => {
    pending += 1
    actionError.value = ''
    applyLocally()
    try {
      await request()
    } catch (error) {
      actionError.value = messageOf(error)
    } finally {
      pending -= 1
    }
    await refresh()
  }

  const patchUser = (userId: string, patch: Partial<UserListItemType>) => {
    users.value = users.value.map((u) => (u.userId === userId ? { ...u, ...patch } : u))
  }
  const find = (userId: string) => users.value.find((u) => u.userId === userId)

  const sendUpdates = async (updates: UserStatsUpdateType[]) => {
    for (const chunk of chunkUpdates(updates)) await userStatsApi.updateUserStats(chunk)
  }

  // --- 操作 ---

  /** 得点を加算 (マイナスで減算)。サーバー側で加算するので、複数の操作元から同時に加点しても取りこぼさない */
  const addScore = (userId: string, delta: number) =>
    mutate(
      () => patchUser(userId, { score: (find(userId)?.score ?? 0) + delta }),
      () => sendUpdates([{ userId, addScore: delta }])
    )

  /** チーム自体に得点を加算 (マイナスで減算)。メンバーの得点とは別に持ち、チームの合計は「メンバーの合計 + チーム得点」 */
  const addTeamScore = (team: DaisyUIColorType, delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return
    return mutate(
      () => (teamScores.value = { ...teamScores.value, [team]: (teamScores.value[team] ?? 0) + delta }),
      () => userStatsApi.updateTeamScores([{ team, addScore: delta }])
    )
  }

  /** 指定チームの現在の所属メンバー全員に得点を加算 (マイナスで減算) */
  const addTeamMemberScore = (team: DaisyUIColorType, delta: number) => {
    const updates = buildTeamScoreUpdates(users.value, team, delta)
    if (updates.length === 0) return

    const targetIds = new Set(updates.map(({ userId }) => userId))
    return mutate(
      () => {
        users.value = users.value.map((user) =>
          targetIds.has(user.userId) ? { ...user, score: user.score + delta } : user
        )
      },
      () => sendUpdates(updates)
    )
  }

  const setScore = (userId: string, score: number) =>
    mutate(
      () => patchUser(userId, { score }),
      () => sendUpdates([{ userId, set: { score } }])
    )

  const setTeam = (userId: string, team: DaisyUIColorType | null) =>
    mutate(
      () => patchUser(userId, { team }),
      () => sendUpdates([{ userId, set: { team } }])
    )

  /** ピン留めを付ける / 外す (ピン留めしたユーザーは、ユーザーリストの先頭に固定される) */
  const setPinned = (userId: string, pinned: boolean) =>
    mutate(
      () => patchUser(userId, { pinned }),
      () => sendUpdates([{ userId, set: { pinned } }])
    )

  /**
   * 二つ名 (title) とアプリ付与バッジを変更する。バッジは置き換えず、追加・削除の差分だけを送る
   * (編集中に Generator が付与したバッジを消さないため。title は変えたときだけ送る)
   */
  const updateUserAwards = (userId: string, changes: { title?: string; badges: BadgeDiff }) => {
    const { title, badges } = changes
    const update: UserStatsUpdateType = {
      userId,
      ...(title !== undefined ? { set: { title } } : {}),
      ...(badges.removed.length ? { removeBadges: badges.removed } : {}),
      ...(badges.added.length ? { addBadges: badges.added } : {}),
    }
    if (!update.set && !update.removeBadges && !update.addBadges) return

    return mutate(
      () => {
        const user = find(userId)
        if (!user) return
        patchUser(userId, {
          ...(title !== undefined ? { title } : {}),
          badges: applyBadgeDiff(user.badges, badges),
        })
      },
      () => sendUpdates([update])
    )
  }

  const addManualUser = (userName: string) =>
    mutate(
      () => undefined, // 追加したユーザーの userId はサーバーが決めるので、画面は取り直して反映する
      () => userStatsApi.addManualUser(userName)
    )

  const removeManualUser = (userId: string) =>
    mutate(
      () => (users.value = users.value.filter((u) => u.userId !== userId)),
      () => userStatsApi.removeManualUser(userId)
    )

  /** 操作結果を指定範囲でリセットする (得点のリセットでは、チーム自体の得点も 0 に戻る) */
  const resetUserStats = (scope: UserStatsResetScopeType) =>
    mutate(
      () => {
        if (scope === 'score' || scope === 'all') teamScores.value = {}
        users.value = users.value.map((user) => {
          const next = { ...user }
          if (scope === 'score' || scope === 'all') next.score = 0
          if (scope === 'management' || scope === 'all') {
            next.team = null
            next.order = null
            next.pinned = false
            next.tags = []
          }
          if (scope === 'awards' || scope === 'all') {
            next.title = ''
            next.badges = []
          }
          return next
        })
      },
      () => userStatsApi.resetUserStats(scope)
    )

  /** 記録保存と得点リセットはサーバー側の1アクションで実行する */
  const saveScoreRecord = async (title: string, description: string): Promise<boolean> => {
    pending += 1
    actionError.value = ''
    let succeeded = false
    try {
      await userStatsApi.saveScoreRecord({ title, description })
      succeeded = true
    } catch (error) {
      actionError.value = messageOf(error)
    } finally {
      pending -= 1
    }
    await refresh()
    return succeeded
  }

  /** コメント由来のユーザーを空にする (手動の操作結果と手動ユーザーは残る) */
  const resetCommentUsers = () =>
    mutate(
      () => (users.value = users.value.filter((u) => u.isManual)),
      () => userStatsApi.resetUsers()
    )

  onMounted(() => {
    void refresh()
    timer = setInterval(() => {
      if (autoRefresh.value && !document.hidden) void refresh()
    }, REFRESH_INTERVAL_MS)
  })
  onBeforeUnmount(() => timer && clearInterval(timer))

  return {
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
  }
}
