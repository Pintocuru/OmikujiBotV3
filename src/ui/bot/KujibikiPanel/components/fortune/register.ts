// src/ui/bot/KujibikiPanel/components/fortune/register.ts
import type { KujibikiComponentOf } from '@/types/ui'
import { registerKujibikiPanelComponents, type KujibikiPanelComponent } from '../../KujibikiPanelRegistry'

/**
 * KujibikiPanel 占いセット
 */
const fortuneComponents = {
  flower: {
    labelKey: 'uiComponents.kujibikiPanel.flower.label',
    isVisual: false,
    loader: () => import('./Flower.vue'),
  },
  bigBang: {
    labelKey: 'uiComponents.kujibikiPanel.bigBang.label',
    isVisual: false,
    loader: () => import('./BigBang.vue'),
  },
} satisfies Record<KujibikiComponentOf<'fortune'>, KujibikiPanelComponent>

export const registerFortuneKujibikiComponents = (select: ReadonlySet<string>) =>
  registerKujibikiPanelComponents({ fortune: fortuneComponents }, select)
