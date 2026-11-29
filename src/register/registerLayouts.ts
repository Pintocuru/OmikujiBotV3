// src/register/registerLayouts.ts
import { registerLayout } from '@/ui/uiRegistry'

// Layout
export const registerAllLayouts = () =>
  registerLayout({
    // common
    commentBubble: () => import('@/layout/common/CommentBubble/CommentBubble.vue'),
    gameRanking: () => import('@/layout/common/GameRanking/GameRanking.vue'),
    kujibikiPanel: () => import('@/layout/common/KujibikiPanel/KujibikiPanel.vue'),
  })
