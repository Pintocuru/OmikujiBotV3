// src/layout/kujibikiPanel.layout.ts
// おみくじのレイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { kujibikiPanelRuntime } from '@/ui/bot/KujibikiPanel/definition'

export const kujibikiPanelLayout = defineLayout({
  key: 'kujibikiPanel',
  category: 'main',
  loader: () => import('@/layout/KujibikiPanel.vue'),
  uis: [kujibikiPanelRuntime, characterStageRuntime],
})
