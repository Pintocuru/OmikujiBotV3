// src/layout/gameRanking.layout.ts
// ゲームランキングのレイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { gameRankingRuntime } from '@/ui/game/GameRanking/definition'

export const gameRankingLayout = defineLayout({
  key: 'gameRanking',
  category: 'main',
  loader: () => import('@/layout/GameRanking.vue'),
  uis: [gameRankingRuntime],
})
