// src/console/control/UsersConsole/composables/useUsersConsole.ts
import { onBeforeUnmount, onMounted, ref, type Ref } from 'vue'
import { userStatsApi } from '@/manager/services/userStatsApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import type { TeamScoresType, UserListItemType, UserStatsResetScopeType, UserStatsUpdateType } from '@/types/api'
import type { DaisyUIColorType } from '@/types/core'
import { applyBadgeDiff, type BadgeDiff } from '../scripts/badgeDiff'
import { applyUserStatsReset } from '../scripts/userReset'
import { chunkUpdates, scoreDelta } from '../scripts/usersConsole'
import { ConsoleStatus } from '@/console/types'

const REFRESH_INTERVAL_MS = 3000

/**
 * ユーザー操作画面のデータと操作
 * - 操作は、画面にすぐ反映 (楽観的更新) してからサーバーに送り、終わったら取り直して合わせる
 * - 操作を送っている間は、自動更新で画面を上書きしない
 */
export function useUsersConsole() {
  const users = ref<UserListItemType[]>([])
  const teamScores = ref<TeamScoresType>({})
  const status = ref<ConsoleStatus>('loading')
  const errorMessage = ref('') // 読み込みの失敗
  const actionError = ref('') // 操作の失敗 (画面は残したまま、メッセージだけ出す)
  const recordError = ref('') // 「記録してリセット」の失敗 (ダイアログの中に出す。画面上部の actionError とは分ける)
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

  /**
   * 画面を先に変えて、サーバーに送る。終わったらサーバーの内容に取り直す (失敗したときも、サーバーの内容に戻る)
   * 失敗のメッセージは errorTarget に入れる (既定は画面上部の actionError)。成功したら true
   */
  const mutate = async (
    applyLocally: () => void,
    request: () => Promise<unknown>,
    errorTarget: Ref<string> = actionError
  ): Promise<boolean> => {
    pending += 1
    errorTarget.value = ''
    applyLocally()
    let succeeded = false
    try {
      await request()
      succeeded = true
    } catch (error) {
      errorTarget.value = messageOf(error)
    } finally {
      pending -= 1
    }
    await refresh()
    return succeeded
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

  /** チーム自体の得点を加算 (マイナスで減算)。メンバーの得点とは別に保持する */
  const addTeamScore = (team: DaisyUIColorType, delta: number) => {
    if (!Number.isFinite(delta) || delta === 0) return
    return mutate(
      () => (teamScores.value = { ...teamScores.value, [team]: (teamScores.value[team] ?? 0) + delta }),
      () => userStatsApi.updateTeamScores([{ team, addScore: delta }])
    )
  }

  /** 得点を入力値にする。現在値との差分を addScore で送る (差分 0 は送らない)。同時に加点されていると、入力値ちょうどにはならない */
  const setScore = (userId: string, target: number) => {
    const delta = scoreDelta(find(userId)?.score ?? 0, target)
    if (delta === 0) return
    return addScore(userId, delta)
  }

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
   * 二つ名 (title)・アプリ付与バッジ・汎用タグを変更する。バッジは置き換えず、追加・削除の差分だけを送る
   * (編集中に Generator が付与したバッジを消さないため。title / tags は変えたときだけ送る)
   */
  const updateUserAwards = (
    userId: string,
    changes: { title?: string; badges: BadgeDiff; tags?: Record<string, string> }
  ) => {
    const { title, badges, tags } = changes
    const set = {
      ...(title !== undefined ? { title } : {}),
      ...(tags !== undefined ? { tags } : {}),
    }
    const update: UserStatsUpdateType = {
      userId,
      ...(Object.keys(set).length ? { set } : {}),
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
          ...(tags !== undefined ? { tags } : {}),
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
        const next = applyUserStatsReset({ users: users.value, teamScores: teamScores.value }, scope)
        users.value = next.users
        teamScores.value = next.teamScores
      },
      () => userStatsApi.resetUserStats(scope)
    )

  /** 記録保存と得点リセットはサーバー側の1アクションで実行する (失敗は recordError に出る。成功したら true) */
  const saveScoreRecord = (title: string, description: string): Promise<boolean> =>
    mutate(
      () => undefined, // 得点のリセットはサーバー側で行うので、画面は取り直して反映する
      () => userStatsApi.saveScoreRecord({ title, description }),
      recordError
    )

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
    recordError,
    lastLoadedAt,
    autoRefresh,
    refresh,
    addScore,
    addTeamScore,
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
