// src/generator/stores/createAppServices.ts
import { shallowReactive } from 'vue'
import { UserStatsManager } from '@/common/UserStats/UserStatsManager'
import { UserStatsControlSync } from './UserStats/UserStatsControlSync'
import { ServiceMetaStore } from './MetaState/MetaStateService'
import { StreamStatsManager } from './StreamStats/StreamStatsManager'
import { StatsRecorder } from './StreamStats/StatsRecorder'
import { SurveyStateManager } from './Survey/SurveyStateManager'
import { ExternalEventState } from './ExternalEvent/ExternalEventState'
import { ReactionStatsManager } from './ReactionManager/ReactionStatsManager'
import { RecentCommentsManager } from './RecentComments/RecentCommentsManager'
import { ExpressionEngine } from '@/engine/VariablePlaceholder/ExpressionEngine'
import { PlaceholderVariable } from '@/engine/types/VariablePlaceholder'
import { GameScriptManager } from '@/engine/GameScriptPlay/GameScriptManager'
import type { TeamScoresType, WinnerType } from '@/types/api'
import type { GameLocaleType } from '@/types/OmikujiData'

/**
 * 配信の数値を持つ Service を作る
 */
export function createAppServices(getGameLocale?: () => GameLocaleType) {
  const userStats = new UserStatsManager(shallowReactive(new Map()))
  const userStatsSync = new UserStatsControlSync(
    userStats,
    shallowReactive(new Map()),
    shallowReactive({ current: null as WinnerType | null }),
    shallowReactive({ current: {} as TeamScoresType })
  )
  const scriptManager = new GameScriptManager(getGameLocale)
  const serviceMetaStore = ServiceMetaStore.connect()
  const streamStats = new StreamStatsManager()
  const placeholderVariable = new PlaceholderVariable(shallowReactive(new ExpressionEngine()))
  const reactionStats = new ReactionStatsManager()
  const recentComments = new RecentCommentsManager()
  const surveyState = new SurveyStateManager()
  const externalEventState = new ExternalEventState()

  // 名簿と配信統計への記録 (配信開始時刻より前のコメントは入れない)
  const statsRecorder = new StatsRecorder({
    getMeta: () => serviceMetaStore.getCurrent(),
    record: (omiken) => {
      streamStats.record(omiken)
      userStats.recordComment(omiken)
    },
    reset: () => {
      streamStats.reset()
      userStats.reset()
      userStatsSync.restoreManualUsers()
    },
  })

  // 配信単位のデータ(配信統計・ユーザー統計)をまとめてリセットする
  // わんコメ側のコメントがリセットされたとき、エディターのセッションリセットで使う。
  // (リアクション統計はリアクション購読の開始・停止に合わせてリセットする。評価ブロックの変数は配信が変わっても残す)
  const resetStreamData = () => {
    statsRecorder.clear()
    streamStats.reset()
    userStats.reset()
    recentComments.reset()
  }

  // 配信開始時に各種データリセット
  // previous が null の最初の通知は、遷移ではなく「最初の観測」。配信中にジェネレーターを開き直しても、統計を消さない
  serviceMetaStore.subscribe((event) => {
    if (event.previous !== null && !event.previous.isLive && event.current.isLive) {
      recentComments.reset()
      statsRecorder.restart()
    } else {
      statsRecorder.sync()
    }
  })

  return {
    userStats,
    userStatsSync,
    scriptManager,
    serviceMetaStore,
    streamStats,
    placeholderVariable,
    reactionStats,
    recentComments,
    surveyState,
    externalEventState,
    resetStreamData,
    statsRecorder,
  }
}
