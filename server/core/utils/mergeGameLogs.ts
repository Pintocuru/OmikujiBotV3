// server/core/utils/mergeGameLogs.ts
// 配信ファイルにゲームログを追記した結果を計算する純粋関数
import {
  GameStateSchema,
  UserStatsSchema,
  type GameDisplayType,
  type GameLogType,
  type StreamGameFileType,
} from '@/types/api'

interface MergeInput {
  streamId: string
  eventKey: string
  logs: GameLogType[]
  profileImage?: string
  display?: GameDisplayType
  now: number
}

/**
 * - 同じ log.id が保存済み (または、入力内で重複) なら追加しない
 * - userMap の回数・累計ポイント・自己ベスト・アイコンを更新する (totalWins は更新しない)
 * - display は渡されたら丸ごと上書きする
 * - 追加が 1 件もなければ next は null
 */
export function mergeGameLogs(
  current: StreamGameFileType | null,
  { streamId, eventKey, logs, profileImage, display, now }: MergeInput
): { next: StreamGameFileType | null; appendedCount: number } {
  const state =
    current && Object.hasOwn(current.states, eventKey) ? current.states[eventKey] : GameStateSchema.parse({ eventKey })

  const savedIds = new Set(state.logs.map((saved) => saved.id))
  const newLogs = logs.filter((log) => !savedIds.has(log.id) && (savedIds.add(log.id), true))
  if (newLogs.length === 0) return { next: null, appendedCount: 0 }

  // userId をキーに使うので、代入ではなく computed key のスプレッドで更新する
  let userMap = state.userMap
  for (const log of newLogs) {
    const previous = Object.hasOwn(userMap, log.userId)
      ? userMap[log.userId]
      : UserStatsSchema.parse({ userId: log.userId })

    userMap = {
      ...userMap,
      [log.userId]: {
        ...previous,
        totalDraws: previous.totalDraws + 1,
        totalPoints: previous.totalPoints + log.score,
        bestScore: Math.max(previous.bestScore, log.score),
        ...(profileImage ? { profileImage } : {}),
      },
    }
  }

  const nextState = { ...state, logs: [...state.logs, ...newLogs], userMap, ...(display ? { display } : {}) }
  const next: StreamGameFileType = {
    streamId,
    createdAt: current?.createdAt ?? now,
    updatedAt: now,
    states: { ...current?.states, [eventKey]: nextState },
  }
  return { next, appendedCount: newLogs.length }
}
