// src/console/log/GameLog/scripts/gameLogView.ts
// ゲームログの見え方の設定 (画面だけの設定。localStorage に保存する)
// 最後に見たタブと、タブごとの表示項目・ログの並べ替え。サーバーには保存しない
// 作りは UsersConsole の usersConsoleView.ts と同じ (キーだけ別)

/** localStorage のキー (UsersConsole の liveConsole.usersConsoleView と同じ命名) */
export const GAME_LOG_VIEW_STORAGE_KEY = 'liveConsole.gameLogView'

export const GAME_LOG_TABS = ['ranking', 'users', 'logs'] as const
export type GameLogTab = (typeof GAME_LOG_TABS)[number]

/** タブごとの列 (並びは、表示項目チェックボックスの並びでもある) */
export const GAME_LOG_COLUMN_KEYS = {
  ranking: ['rank', 'user', 'score', 'createdAt'],
  users: ['user', 'draws', 'totalPoints', 'bestScore', 'lastPlayedAt'],
  logs: ['time', 'icon', 'user', 'item', 'score', 'flag'],
} as const satisfies Record<GameLogTab, readonly string[]>

export type GameLogColumnKey<T extends GameLogTab = GameLogTab> = (typeof GAME_LOG_COLUMN_KEYS)[T][number]
export type GameLogColumns = { [T in GameLogTab]: Record<GameLogColumnKey<T>, boolean> }

/** ログの並べ替え (時刻・スコア・名前) */
export const LOG_SORT_KEYS = ['time', 'score', 'name'] as const
export type LogSortKey = (typeof LOG_SORT_KEYS)[number]
export type SortDirection = 'asc' | 'desc'

export interface GameLogViewSettings {
  /** 最後に見たタブ */
  tab: GameLogTab
  /** タブごとの列の表示・非表示。user 列は常時表示 (切り替え不可) */
  columns: GameLogColumns
  logSortKey: LogSortKey
  logSortDirection: SortDirection
}

/** 列の表示の初期値。flag は使わない記録が多いので、初めは出さない */
export function defaultGameLogViewSettings(): GameLogViewSettings {
  return {
    tab: 'ranking',
    columns: {
      ranking: { rank: true, user: true, score: true, createdAt: true },
      users: { user: true, draws: true, totalPoints: true, bestScore: true, lastPlayedAt: true },
      logs: { time: true, icon: true, user: true, item: true, score: true, flag: false },
    },
    logSortKey: 'time',
    logSortDirection: 'desc',
  }
}

/** 並べ替えの既定の向き (時刻・スコアは大きい順、名前は昇順) */
export const defaultLogSortDirection = (key: LogSortKey): SortDirection => (key === 'name' ? 'asc' : 'desc')

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

/**
 * 保存済みの設定を読む。項目ごとに検証し、読めない項目は既定値に戻す
 * (壊れた保存値で画面が開けなくならないようにする)
 */
export function parseGameLogViewSettings(raw: string | null): GameLogViewSettings {
  const defaults = defaultGameLogViewSettings()
  if (!raw) return defaults

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return defaults
  }
  if (!isRecord(parsed)) return defaults

  const columns = defaults.columns
  const saved = isRecord(parsed.columns) ? parsed.columns : {}
  for (const tab of GAME_LOG_TABS) {
    const savedTab = isRecord(saved[tab]) ? saved[tab] : {}
    const target = columns[tab] as Record<string, boolean>
    for (const key of GAME_LOG_COLUMN_KEYS[tab]) {
      if (typeof savedTab[key] === 'boolean') target[key] = savedTab[key]
    }
    target.user = true // 名前の列は常時表示
  }

  return {
    tab: GAME_LOG_TABS.includes(parsed.tab as GameLogTab) ? (parsed.tab as GameLogTab) : defaults.tab,
    columns,
    logSortKey: LOG_SORT_KEYS.includes(parsed.logSortKey as LogSortKey)
      ? (parsed.logSortKey as LogSortKey)
      : defaults.logSortKey,
    logSortDirection:
      parsed.logSortDirection === 'asc' || parsed.logSortDirection === 'desc'
        ? parsed.logSortDirection
        : defaults.logSortDirection,
  }
}

export function serializeGameLogViewSettings(settings: GameLogViewSettings): string {
  return JSON.stringify(settings)
}

/** 列の表示・非表示を切り替える (タブごと)。user 列は常時表示なので変えない */
export function setColumnVisible(
  settings: GameLogViewSettings,
  tab: GameLogTab,
  key: string,
  visible: boolean
): GameLogViewSettings {
  if (key === 'user') return settings
  if (!(GAME_LOG_COLUMN_KEYS[tab] as readonly string[]).includes(key)) return settings
  return { ...settings, columns: { ...settings.columns, [tab]: { ...settings.columns[tab], [key]: visible } } }
}

/** ログの並べ替えを変える。同じ項目をもう一度選ぶと向きが逆になり、別の項目は既定の向きから始める */
export function changeLogSort(settings: GameLogViewSettings, key: LogSortKey): GameLogViewSettings {
  if (settings.logSortKey === key)
    return { ...settings, logSortDirection: settings.logSortDirection === 'asc' ? 'desc' : 'asc' }
  return { ...settings, logSortKey: key, logSortDirection: defaultLogSortDirection(key) }
}
