// src/ui/bot/CharacterStage/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/defineUi'

export const characterStageRuntime = defineUiRuntime({
  kind: 'characterStage',
  loader: () => import('@/ui/bot/CharacterStage/CharacterStage.vue'),
})

export const characterStageUi = /* @__PURE__ */ withUiEditor(characterStageRuntime, {
  editor: () => import('@/ui/bot/CharacterStage/editor/CharacterStageEditor.vue'),
  slotsEditor: () => import('@/ui/bot/CharacterStage/editor/CharacterStageSlotsEditor.vue'),
  preview: () => import('@/ui/bot/CharacterStage/editor/CharacterStagePreview.vue'),
})
