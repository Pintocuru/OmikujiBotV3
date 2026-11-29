// src/ui/bot/KujibikiPanel/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/defineUi'
import { registerStandardKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/standard/register'
import { registerFortuneKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/fortune/register'
import { registerSpecialKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/special/register'

export const kujibikiPanelRuntime = defineUiRuntime({
  kind: 'kujibikiPanel',
  loader: () => import('@/ui/bot/KujibikiPanel/KujibikiPanel.vue'),
  registerComponents: () => {
    registerStandardKujibikiComponents()
    registerFortuneKujibikiComponents()
    registerSpecialKujibikiComponents()
  },
})

export const kujibikiPanelUi = /* @__PURE__ */ withUiEditor(kujibikiPanelRuntime, {
  editor: () => import('@/ui/bot/KujibikiPanel/editor/KujibikiPanelEditor.vue'),
  preview: () => import('@/ui/bot/KujibikiPanel/editor/KujibikiPanelMessagePreview.vue'),
})
