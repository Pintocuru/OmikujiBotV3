// src/ui/bot/KujibikiPanel/components/standard/register.ts
import type { KujibikiComponentOf } from '@/types/ui'
import {
  registerKujibikiPanelComponents,
  type KujibikiPanelComponent,
} from '@/ui/bot/KujibikiPanel/KujibikiPanelRegistry'

/**
 * KujibikiPanel 標準セット
 */
const standardComponents = {
  omikuji: {
    labelKey: 'uiComponents.kujibikiPanel.omikuji.label',
    isVisual: false,
    loader: () => import('./Omikuji.vue'),
  },
  tarot: { labelKey: 'uiComponents.kujibikiPanel.tarot.label', isVisual: false, loader: () => import('./Tarot.vue') },
} satisfies Record<KujibikiComponentOf<'standard'>, KujibikiPanelComponent>

export const registerStandardKujibikiComponents = (select: ReadonlySet<string>) =>
  registerKujibikiPanelComponents({ standard: standardComponents }, select)
