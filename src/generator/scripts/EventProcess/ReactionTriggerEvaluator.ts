// src/generator/scripts/EventProcess/ReactionTriggerEvaluator.ts
import type { ReactionStatsManagerType } from '@/types/generator'
import type { ReactionTriggerType } from '@/types/OmikujiData'

export function getTargetTotal(trigger: ReactionTriggerType, stats: ReactionStatsManagerType): number {
  if (!trigger.reactions || trigger.reactions.length === 0) return 0
  return stats.getTotal(trigger.reactions)
}

export interface ReactionTriggerState {
  previousTotal: number
  /** windowReach: 直近回数が閾値未満へ戻るまで false */
  windowArmed: boolean
}

export interface ReactionTriggerEvaluation {
  fired: boolean
  state: ReactionTriggerState
}

/**
 * リアクションのトリガーを評価する。
 * previousWindowCount は今回のリアクションを記録する直前の直近回数。
 * 記録前に閾値未満へ戻っていた場合に再武装するため、呼び出し側で測る。
 */
export function evaluateReactionTrigger(
  trigger: ReactionTriggerType,
  stats: ReactionStatsManagerType,
  state: ReactionTriggerState,
  previousWindowCount: number,
  now = Date.now()
): ReactionTriggerEvaluation {
  const { reactions, comparison, value, windowSeconds } = trigger
  const total = getTargetTotal(trigger, stats)
  const nextState = { ...state, previousTotal: total }

  if (!reactions || reactions.length === 0) return { fired: false, state: nextState }

  switch (comparison) {
    case 'milestone':
      return { fired: evaluateMilestone(total, state.previousTotal, value), state: nextState }
    case 'equal':
      return { fired: state.previousTotal < value && total >= value, state: nextState }
    case 'windowReach': {
      if (value <= 0) return { fired: false, state: nextState }
      const armed = state.windowArmed || previousWindowCount < value
      const recentCount = stats.getRecentCount(reactions, windowSeconds * 1000, now)
      if (recentCount < value) return { fired: false, state: { ...nextState, windowArmed: true } }
      return { fired: armed, state: { ...nextState, windowArmed: false } }
    }
    default:
      return { fired: false, state: nextState }
  }
}

function evaluateMilestone(total: number, previousTotal: number, value: number): boolean {
  if (value <= 0) return false
  return Math.floor(total / value) > Math.floor(previousTotal / value)
}
