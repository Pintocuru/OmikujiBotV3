// src/console/control/UsersConsole/scripts/usersConsoleView.ts
// ユーザーリストの見え方の設定 (画面だけの設定。localStorage に保存する)
// サーバーには保存しない。OBS 表示や記録には影響しない
import type { UserColumnKey, UserSortDirection, UserSortKey } from '@/console/types'

/** localStorage のキー (EventPads の liveConsole.padLayout と同じ命名) */
export const USERS_CONSOLE_VIEW_STORAGE_KEY = 'liveConsole.usersConsoleView'

/** 列の並び (表示項目チェックボックスの並びでもある) */
export const USER_COLUMN_KEYS: readonly UserColumnKey[] = ['user', 'team', 'score', 'gift', 'time', 'latestComment']

const SORT_KEYS: readonly UserSortKey[] = ['name', 'team', 'score', 'gift', 'recent']

export interface UsersConsoleViewSettings {
  sortKey: UserSortKey
  sortDirection: UserSortDirection
  /** 列ごとの表示・非表示。user 列は常時表示 (切り替え不可) */
  columns: Record<UserColumnKey, boolean>
  teamBarsOpen: boolean
  pinnedUserIds: string[]
  hiddenUserIds: string[]
}

// 表示の初期値
export function defaultUsersConsoleViewSettings(): UsersConsoleViewSettings {
  return {
    sortKey: 'recent',
    sortDirection: 'desc',
    columns: { user: true, team: false, score: false, gift: true, time: true, latestComment: true },
    teamBarsOpen: true,
    pinnedUserIds: [],
    hiddenUserIds: [],
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const stringArrayOf = (value: unknown): string[] =>
  Array.isArray(value) ? [...new Set(value.filter((item): item is string => typeof item === 'string'))] : []

/**
 * 保存済みの設定を読む。項目ごとに検証し、読めない項目は既定値に戻す
 * (壊れた保存値で画面が開けなくならないようにする)
 */
export function parseUsersConsoleViewSettings(raw: string | null): UsersConsoleViewSettings {
  const defaults = defaultUsersConsoleViewSettings()
  if (!raw) return defaults

  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return defaults
  }
  if (!isRecord(parsed)) return defaults

  const columns = { ...defaults.columns }
  if (isRecord(parsed.columns)) {
    for (const key of USER_COLUMN_KEYS) {
      if (typeof parsed.columns[key] === 'boolean') columns[key] = parsed.columns[key]
    }
  }
  columns.user = true // ユーザー列は常時表示

  return {
    sortKey: SORT_KEYS.includes(parsed.sortKey as UserSortKey) ? (parsed.sortKey as UserSortKey) : defaults.sortKey,
    sortDirection:
      parsed.sortDirection === 'asc' || parsed.sortDirection === 'desc' ? parsed.sortDirection : defaults.sortDirection,
    columns,
    teamBarsOpen: typeof parsed.teamBarsOpen === 'boolean' ? parsed.teamBarsOpen : defaults.teamBarsOpen,
    pinnedUserIds: stringArrayOf(parsed.pinnedUserIds),
    hiddenUserIds: stringArrayOf(parsed.hiddenUserIds),
  }
}

export function serializeUsersConsoleViewSettings(settings: UsersConsoleViewSettings): string {
  return JSON.stringify(settings)
}

/** 列の表示・非表示を切り替える。user 列は常時表示なので変えない */
export function setColumnVisible(
  settings: UsersConsoleViewSettings,
  key: UserColumnKey,
  visible: boolean
): UsersConsoleViewSettings {
  if (key === 'user') return settings
  return { ...settings, columns: { ...settings.columns, [key]: visible } }
}

/** ピン留めを付ける / 外す。付けるときは「隠す」を外す (排他) */
export function togglePinnedUser(settings: UsersConsoleViewSettings, userId: string): UsersConsoleViewSettings {
  if (settings.pinnedUserIds.includes(userId))
    return { ...settings, pinnedUserIds: settings.pinnedUserIds.filter((id) => id !== userId) }
  return {
    ...settings,
    pinnedUserIds: [...settings.pinnedUserIds, userId],
    hiddenUserIds: settings.hiddenUserIds.filter((id) => id !== userId),
  }
}

/** 「隠す」を付ける / 外す。付けるときはピン留めを外す (排他) */
export function toggleHiddenUser(settings: UsersConsoleViewSettings, userId: string): UsersConsoleViewSettings {
  if (settings.hiddenUserIds.includes(userId))
    return { ...settings, hiddenUserIds: settings.hiddenUserIds.filter((id) => id !== userId) }
  return {
    ...settings,
    hiddenUserIds: [...settings.hiddenUserIds, userId],
    pinnedUserIds: settings.pinnedUserIds.filter((id) => id !== userId),
  }
}
