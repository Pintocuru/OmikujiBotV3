// src/ui/bot/CharacterStage/definition.ts
import { defineUi } from '@/register/defineUi'

export const characterStageUi = defineUi({
  kind: 'characterStage',
  icon: 'UserSquare',
  loader: () => import('@/ui/bot/CharacterStage/CharacterStage.vue'),
  editor: {
    editor: () => import('@/ui/bot/CharacterStage/editor/CharacterStageEditor.vue'),
    slotsEditor: () => import('@/ui/bot/CharacterStage/editor/CharacterStageSlotsEditor.vue'),
    preview: () => import('@/ui/bot/CharacterStage/editor/CharacterStagePreview.vue'),
  },
})
