// src/editor/stores/navigationHistory.ts
import type { CategoryType } from '@/types/OmikujiData'

export type NavigationLocation =
  | { kind: 'top' }
  | { kind: 'category'; category: CategoryType; itemKey: string | null }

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

export const pushNavigationHistory = (history: NavigationHistory, location: NavigationLocation): NavigationHistory => {
  if (sameNavigationLocation(history.entries[history.index], location)) return history
  const entries = [...history.entries.slice(0, history.index + 1), location]
  return { entries, index: entries.length - 1 }
}

const moveNavigationHistory = (
  history: NavigationHistory,
  direction: -1 | 1,
  isValid: (location: NavigationLocation) => boolean
): { history: NavigationHistory; location: NavigationLocation | null } => {
  const entries = [...history.entries]
  let index = history.index + direction

  while (index >= 0 && index < entries.length) {
    if (isValid(entries[index])) return { history: { entries, index }, location: entries[index] }
    entries.splice(index, 1)
    if (direction === -1) index -= 1
  }

  return { history: { entries, index: Math.min(history.index, entries.length - 1) }, location: null }
}

export const backNavigationHistory = (
  history: NavigationHistory,
  isValid: (location: NavigationLocation) => boolean
) => moveNavigationHistory(history, -1, isValid)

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
