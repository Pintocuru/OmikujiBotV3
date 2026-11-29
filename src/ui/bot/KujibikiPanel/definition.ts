// src/ui/bot/KujibikiPanel/definition.ts
import { defineUi } from '@/register/defineUi'
import { registerStandardKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/standard/register'
import { registerFortuneKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/fortune/register'
import { registerSpecialKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/special/register'

export const kujibikiPanelUi = defineUi({
  kind: 'kujibikiPanel',
  icon: 'Sparkles',
  loader: () => import('@/ui/bot/KujibikiPanel/KujibikiPanel.vue'),
  editor: {
    editor: () => import('@/ui/bot/KujibikiPanel/editor/KujibikiPanelEditor.vue'),
    preview: () => import('@/ui/bot/KujibikiPanel/editor/KujibikiPanelMessagePreview.vue'),
  },
  registerComponents: () => {
    registerStandardKujibikiComponents()
    registerFortuneKujibikiComponents()
    registerSpecialKujibikiComponents()
  },
})
