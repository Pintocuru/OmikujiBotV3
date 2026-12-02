// src/ui/bot/KujibikiPanel/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerStandardKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/standard/register'
import { registerFortuneKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/fortune/register'
import { registerSpecialKujibikiComponents } from '@/ui/bot/KujibikiPanel/components/special/register'

export const kujibikiPanelRuntime = defineUiRuntime({
  kind: 'kujibikiPanel',
  loader: () => import('@/ui/bot/KujibikiPanel/KujibikiPanel.vue'),
  registerComponents: (select) => {
    registerStandardKujibikiComponents(select)
    registerFortuneKujibikiComponents(select)
    registerSpecialKujibikiComponents(select)
  },
})
