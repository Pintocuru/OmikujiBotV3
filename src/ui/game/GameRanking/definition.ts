// src/ui/game/GameRanking/definition.ts
import { defineUi } from '@/register/defineUi'
import { registerStandardRankingComponents } from '@/ui/game/GameRanking/components/standard/register'

export const gameRankingUi = defineUi({
  kind: 'gameRanking',
  icon: 'Trophy',
  loader: () => import('@/ui/game/GameRanking/GameRanking.vue'),
  editor: {
    editor: () => import('@/ui/game/GameRanking/editor/GameRankingEditor.vue'),
    preview: () => import('@/ui/game/GameRanking/editor/GameRankingMessagePreview.vue'),
  },
  registerComponents: registerStandardRankingComponents,
})
