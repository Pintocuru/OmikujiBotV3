// src/ui/game/GameRanking/scripts/toGameLog.ts
import { BotMessageRankingType } from '@/types/generator'
import { GameDisplayType, GameLogSchema, GameLogType } from '@/types/api'

/**
 * BotMessageRankingType → GameLogType (API で保存する形)
 * - userName: 閲覧用の表示名 (slots.listName があればそれ、なければ user.userName)
 * - item: 表示用の得点 label (空なら入れない)
 * - flag はランキングでは使わないため、入れない。
 */
export const toGameLog = (message: BotMessageRankingType): GameLogType => {
  return GameLogSchema.parse({
    id: message.id,
    userId: message.user.userId,
    userName: message.slots.listName || message.user.userName,
    score: message.slots.score,
    ...(message.slots.scoreText ? { item: message.slots.scoreText } : {}),
    createdAt: message.timestamp,
  })
}

/**
 * console の GameLog に渡す表示名・見出し
 * ゲームの名前は GameRanking からは分からないので、label は渡さない (console は eventKey で表示する)
 */
export const GAME_RANKING_DISPLAY: GameDisplayType = { scoreLabel: 'スコア', itemLabel: '得点' }
