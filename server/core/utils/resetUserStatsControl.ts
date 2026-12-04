// server/core/utils/resetUserStatsControl.ts
import type { UserStatsControlType, UserStatsResetScopeType } from '@/types/api'

type PartialResetScope = Exclude<UserStatsResetScopeType, 'all'>

/** 指定範囲だけを初期化し、差分同期用の rev / updatedAt を更新する */
export function resetUserStatsControl(
  control: UserStatsControlType,
  scope: PartialResetScope,
  revision: number,
  updatedAt: number
): UserStatsControlType {
  const next: UserStatsControlType = { ...control, rev: revision, updatedAt }
  if (scope === 'score') delete next.score
  if (scope === 'management') {
    delete next.team
    delete next.order
    delete next.pinned
    delete next.tags
  }
  if (scope === 'awards') {
    delete next.title
    delete next.badges
  }
  return next
}
