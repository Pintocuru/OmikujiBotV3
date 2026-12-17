// src/ui/bot/KujibikiPanel/composables/toKujibikiGameLog.ts
import { BotMessageType } from '@/types/generator'
import { GameLogSchema, GameLogType } from '@/types/api'

/** 運勢 → score (ランキング判定用の数値。大きいほど良い運勢) */
const FORTUNE_SCORE: Record<string, number> = {
  大吉: 8,
  吉: 7,
  中吉: 6,
  小吉: 5,
  末吉: 4,
  凶: 3,
  大凶: 2,
  残念賞: 1,
}

const slotText = (value: unknown): string => (typeof value === 'string' ? value : '')

/**
 * KujibikiPanel の表示メッセージ → GameLogType (API で保存する形)
 * - score: 運勢 (slot0) の数値化。未知の運勢は 0
 * - item: 【運勢】メイン文（カテゴリ：サブ文）形式の表示文
 * - user がいないメッセージは記録しない (null)
 */
export const toKujibikiGameLog = (message: BotMessageType): GameLogType | null => {
  if (!message.user) return null
  const fortune = slotText(message.slots?.slot0)
  const main = slotText(message.slots?.slot1)
  const category = slotText(message.slots?.slot2)
  const sub = slotText(message.slots?.slot3)
  const item = [
    fortune ? `【${fortune}】` : '',
    main,
    category || sub ? `（${category}${category && sub ? '：' : ''}${sub}）` : '',
  ]
    .filter(Boolean)
    .join('')
  return GameLogSchema.parse({
    id: message.id,
    userId: message.user.userId,
    userName: message.user.userName,
    score: FORTUNE_SCORE[fortune] ?? 0,
    ...(item ? { item } : {}),
    createdAt: message.timestamp,
  })
}
