// src/console/log/GameLog/composables/useGameLogColumnLabels.ts
// 列の見出し。記録側が渡した見出し (score / item / flag) があればそれ、なければ console の既定の見出し
import { useI18n } from 'vue-i18n'
import type { GameStateType } from '@/types/api'
import type { GameLogTab } from '../scripts/gameLogView'

export function useGameLogColumnLabels() {
  const { t } = useI18n()

  /** tab の key の列の見出し (state がなければ既定の見出し) */
  const columnLabel = (tab: GameLogTab, key: string, state: GameStateType | null | undefined): string => {
    const display = state?.display
    if (tab === 'ranking' && key === 'score' && display?.scoreLabel) return display.scoreLabel
    if (tab === 'logs') {
      if (key === 'score' && display?.scoreLabel) return display.scoreLabel
      if (key === 'item' && display?.itemLabel) return display.itemLabel
      if (key === 'flag' && display?.flagLabel) return display.flagLabel
    }
    return t(`gameLog.${tab}.columns.${key}`)
  }

  return { columnLabel }
}
