// src/console/log/StreamActivity/scripts/summarizeActivity.ts
// 1枠ぶんの活動値から、表示する並び・合計を作る (純粋関数)
import type { StreamActivityUserType } from '@/types/api'

/** 並び替えの種類 (no: この枠でのコメント数 / giftPrice: この枠でのギフト金額 / tc: コメント総数) */
export type ActivitySortKey = 'no' | 'giftPrice' | 'tc'

/** 画面の切り替えボタンの表示名 (並びは、ボタンの並び。既定は先頭の no) */
export const activitySortLabels: Record<ActivitySortKey, string> = {
  no: 'この配信のコメント数',
  giftPrice: 'ギフト金額',
  tc: 'コメント総数',
}
export const DEFAULT_ACTIVITY_SORT_KEY: ActivitySortKey = 'no'

/** 枠の合計 */
export interface ActivityTotals {
  userCount: number // 参加ユーザー数
  totalComments: number // この枠の合計コメント数 (no の合計)
  totalGiftPrice: number // 合計ギフト金額
}

/** 名前が無い記録 (名前を保存する前のファイル) は userId を表示する */
export const displayName = (user: Pick<StreamActivityUserType, 'userId' | 'userName'>): string =>
  user.userName || user.userId

/**
 * 選んだ値の多い順に並べる (元の配列は変えない)
 * 同じ値のときは、no → tc → giftPrice の多い順、最後は userId 順 (並びが入れ替わらないように)
 */
export function sortActivityUsers(
  users: readonly StreamActivityUserType[],
  key: ActivitySortKey
): StreamActivityUserType[] {
  const order: ActivitySortKey[] = [key, 'no', 'tc', 'giftPrice']
  return [...users].sort((a, b) => {
    for (const k of order) {
      if (a[k] !== b[k]) return b[k] - a[k]
    }
    return a.userId.localeCompare(b.userId)
  })
}

/** 参加ユーザー数・合計コメント数 (no の合計)・合計ギフト金額 */
export function summarizeActivity(users: readonly StreamActivityUserType[]): ActivityTotals {
  return {
    userCount: users.length,
    totalComments: users.reduce((sum, u) => sum + u.no, 0),
    totalGiftPrice: users.reduce((sum, u) => sum + u.giftPrice, 0),
  }
}
