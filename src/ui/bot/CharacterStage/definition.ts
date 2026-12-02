// src/ui/bot/CharacterStage/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'

export const characterStageRuntime = defineUiRuntime({
  kind: 'characterStage',
  loader: () => import('@/ui/bot/CharacterStage/CharacterStage.vue'),
})
