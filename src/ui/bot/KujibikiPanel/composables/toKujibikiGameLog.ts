// src/ui/bot/KujibikiPanel/composables/toKujibikiGameLog.ts
import { BotMessageType } from '@/types/generator'
import { GameDisplayType, GameLogSchema, GameLogType } from '@/types/api'

const slotText = (value: unknown): string => (typeof value === 'string' ? value : '')

/** slots.score (数値文字列) → 数値。未設定・不正値は 0 */
const toScore = (value: unknown): number => {
  const num = typeof value === 'number' ? value : typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN
  return Number.isFinite(num) ? num : 0
}

/**
 * KujibikiPanel の表示メッセージ → GameLogType (API で保存する形)
 * - score: slots.score の数値化 (運勢ごとの数値はシナリオの message step で設定する)。未設定・不正値は 0
 * - item: 【運勢】メイン文（カテゴリ：サブ文）形式の表示文
 * - user がいないメッセージは記録しない (null)
 */
export const toKujibikiGameLog = (message: BotMessageType): GameLogType | null => {
  if (!message.user) return null
  const fortune = slotText(message.slots?.result)
  const main = slotText(message.slots?.detail)
  const category = slotText(message.slots?.subResult)
  const sub = slotText(message.slots?.subDetail)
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
    score: toScore(message.slots?.score),
    ...(item ? { item } : {}),
    createdAt: message.timestamp,
  })
}

/** console の GameLog に渡す表示名・見出し (eventKey の 'kujibikiPanel' をそのまま出さない) */
export const KUJIBIKI_GAME_LOG_DISPLAY: GameDisplayType = { label: 'おみくじ', scoreLabel: 'スコア', itemLabel: '結果' }
