// src/register/registerLayouts.ts
import { registerLayout } from '@/ui/uiRegistry'

// Layout
export const registerAllLayouts = () =>
  registerLayout({
    commentBubble: () => import('@/layout/CommentBubble.vue'),
    gameRanking: () => import('@/layout/GameRanking.vue'),
    kujibikiPanel: () => import('@/layout/KujibikiPanel.vue'),
  })
