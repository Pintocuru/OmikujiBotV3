// src/console/log/GameLog/composables/useGameLogView.ts
// ゲームログの見え方 (検索・最後のタブ・タブごとの表示項目・ログの並べ替え)
// データは持たず、設定だけを持つ。見え方の設定は localStorage に保存する (検索語は保存しない)
import { ref, watch } from 'vue'
import {
  changeLogSort,
  GAME_LOG_VIEW_STORAGE_KEY,
  parseGameLogViewSettings,
  serializeGameLogViewSettings,
  setColumnVisible,
  type GameLogTab,
  type GameLogViewSettings,
  type LogSortKey,
} from '../scripts/gameLogView'

/** 前回の見え方の設定 (Chrome の localStorage。読めないときは既定値) */
const loadSettings = (): GameLogViewSettings => {
  try {
    return parseGameLogViewSettings(localStorage.getItem(GAME_LOG_VIEW_STORAGE_KEY))
  } catch {
    return parseGameLogViewSettings(null)
  }
}

export function useGameLogView() {
  /** 検索語は3つのタブで共通 (タブを切り替えても残る) */
  const query = ref('')
  const settings = ref<GameLogViewSettings>(loadSettings())

  watch(
    settings,
    (value) => {
      try {
        localStorage.setItem(GAME_LOG_VIEW_STORAGE_KEY, serializeGameLogViewSettings(value))
      } catch {
        // 保存できなくても、画面は使える
      }
    },
    { deep: true }
  )

  const setTab = (tab: GameLogTab) => {
    settings.value = { ...settings.value, tab }
  }

  const setColumn = (tab: GameLogTab, key: string, visible: boolean) => {
    settings.value = setColumnVisible(settings.value, tab, key, visible)
  }

  const sortLogs = (key: LogSortKey) => {
    settings.value = changeLogSort(settings.value, key)
  }

  return { query, settings, setTab, setColumn, sortLogs }
}
