// src/layout/gameRanking.layout.ts
// ゲームランキングのレイアウト
import { defineLayout } from '@/register/defineLayout'
import { gameRankingRuntime } from '@/ui/game/GameRanking/definition'

export const gameRankingLayout = defineLayout({
  key: 'gameRanking',
  loader: () => import('@/layout/GameRanking.vue'),
  uis: [gameRankingRuntime],
})
