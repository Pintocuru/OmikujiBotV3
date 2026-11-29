// src/ui/game/GameRanking/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/defineUi'
import { registerStandardRankingComponents } from '@/ui/game/GameRanking/components/standard/register'

export const gameRankingRuntime = defineUiRuntime({
  kind: 'gameRanking',
  loader: () => import('@/ui/game/GameRanking/GameRanking.vue'),
  registerComponents: registerStandardRankingComponents,
})

export const gameRankingUi = /* @__PURE__ */ withUiEditor(gameRankingRuntime, {
  editor: () => import('@/ui/game/GameRanking/editor/GameRankingEditor.vue'),
  preview: () => import('@/ui/game/GameRanking/editor/GameRankingMessagePreview.vue'),
})
