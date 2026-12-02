// src/ui/game/GameRanking/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerStandardRankingComponents } from '@/ui/game/GameRanking/components/standard/register'

export const gameRankingRuntime = defineUiRuntime({
  kind: 'gameRanking',
  loader: () => import('@/ui/game/GameRanking/GameRanking.vue'),
  registerComponents: (select) => registerStandardRankingComponents(select),
})
