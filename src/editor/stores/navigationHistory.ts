// src/editor/stores/navigationHistory.ts
import type { CategoryType } from '@/types/OmikujiData'

export type NavigationLocation = { kind: 'top' } | { kind: 'category'; category: CategoryType; itemKey: string | null }

export const sameNavigationLocation = (a: NavigationLocation, b: NavigationLocation): boolean =>
  a.kind === b.kind &&
  (a.kind === 'top' || (b.kind === 'category' && a.category === b.category && a.itemKey === b.itemKey))

export type NavigationHistory = {
  entries: NavigationLocation[]
  index: number
}

export const createNavigationHistory = (initial: NavigationLocation): NavigationHistory => ({
  entries: [initial],
  index: 0,
})

/** 履歴に残す件数の上限(超えた分は古いものから捨てる) */
export const MAX_NAVIGATION_HISTORY = 100

export const pushNavigationHistory = (history: NavigationHistory, location: NavigationLocation): NavigationHistory => {
  if (sameNavigationLocation(history.entries[history.index], location)) return history
  const entries = [...history.entries.slice(0, history.index + 1), location].slice(-MAX_NAVIGATION_HISTORY)
  return { entries, index: entries.length - 1 }
}

/**
 * 現在地から direction 方向へ、有効な場所まで移動する。
 * 通り過ぎた無効な場所は履歴から取り除く。有効な場所が無ければ移動せず location は null。
 */
const moveNavigationHistory = (
  history: NavigationHistory,
  direction: -1 | 1,
  isValid: (location: NavigationLocation) => boolean
): { history: NavigationHistory; location: NavigationLocation | null } => {
  const inRange = (index: number) => index >= 0 && index < history.entries.length

  const skipped = new Set<number>()
  let target = history.index + direction
  while (inRange(target) && !isValid(history.entries[target])) {
    skipped.add(target)
    target += direction
  }

  const found = inRange(target)
  const entries = history.entries.filter((_, index) => !skipped.has(index))
  const current = found ? target : history.index
  // 取り除いた分だけ、それより後ろの index が前へずれる
  const index = current - [...skipped].filter((skippedIndex) => skippedIndex < current).length

  return { history: { entries, index }, location: found ? history.entries[target] : null }
}

export const backNavigationHistory = (history: NavigationHistory, isValid: (location: NavigationLocation) => boolean) =>
  moveNavigationHistory(history, -1, isValid)

export const forwardNavigationHistory = (
  history: NavigationHistory,
  isValid: (location: NavigationLocation) => boolean
) => moveNavigationHistory(history, 1, isValid)

export const canMoveNavigationHistory = (
  history: NavigationHistory,
  direction: -1 | 1,
  isValid: (location: NavigationLocation) => boolean
): boolean => {
  for (let index = history.index + direction; index >= 0 && index < history.entries.length; index += direction) {
    if (isValid(history.entries[index])) return true
  }
  return false
}
