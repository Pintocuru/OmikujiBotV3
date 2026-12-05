// server/core/utils/resetUserStatsControl.ts
import type { UserStatsControlType, UserStatsResetTargetType } from '@/types/api'

/** 指定した項目だけを初期化し、差分同期用の rev / updatedAt を更新する (teamScore はユーザーごとの項目ではない) */
export function resetUserStatsControl(
  control: UserStatsControlType,
  targets: readonly UserStatsResetTargetType[],
  revision: number,
  updatedAt: number
): UserStatsControlType {
  const next: UserStatsControlType = { ...control, rev: revision, updatedAt }
  const targetSet = new Set(targets)
  if (targetSet.has('score')) delete next.score
  if (targetSet.has('team')) delete next.team
  if (targetSet.has('tags')) delete next.tags
  if (targetSet.has('title')) delete next.title
  if (targetSet.has('badges')) delete next.badges
  return next
}
