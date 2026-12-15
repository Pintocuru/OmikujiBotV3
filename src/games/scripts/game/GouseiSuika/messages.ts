// src/games/scripts/game/GouseiSuika/messages.ts
import { defineGameMessages, type GameMessageCatalog } from '@/games/shared/gameMessages'

const ja = {
  score: '{user}の得点は{points}!',
  sampleUser: '[ユーザー名]',
  botName: 'おみくじBOT',
  'mode.watermelon': 'スイカ', // ランキングの symbol に出る
  'mode.pumpkin': 'カボチャ',
  'mode.whale': 'クジラ',
} as const

export type MessageKey = keyof typeof ja

export const gouseiSuikaMessages: GameMessageCatalog<MessageKey> = {
  ja,
  en: {
    score: "{user}'s score is {points}!",
    sampleUser: '[User name]',
    botName: 'OmikujiBOT',
    'mode.watermelon': 'Watermelon',
    'mode.pumpkin': 'Pumpkin',
    'mode.whale': 'Whale',
  },
  ko: {
    score: '{user}님의 점수는 {points}점!',
    sampleUser: '[사용자 이름]',
    botName: '오미쿠지 BOT',
    'mode.watermelon': '수박',
    'mode.pumpkin': '호박',
    'mode.whale': '고래',
  },
}

export const msg = defineGameMessages(gouseiSuikaMessages)
