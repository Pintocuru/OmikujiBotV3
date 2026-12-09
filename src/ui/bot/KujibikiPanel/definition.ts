// src/ui/bot/KujibikiPanel/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerStandardKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/standard/register'

export const kujibikiPanelRuntime = defineUiRuntime({
  kind: 'kujibikiPanel',
  loader: () => import('@/ui/bot/KujibikiPanel/KujibikiPanel.vue'),
  registerComponents: (select) => {
    registerStandardKujibikiComponents(select)
  },
})
