// src/layout/layouts.ts
// 本体のレイアウト定義。レイアウト → UI の対応表は、ここの uis から導出される
import { defineLayout } from '@/register/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleRuntime } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelRuntime } from '@/ui/bot/KujibikiPanel/definition'
import { gameRankingRuntime } from '@/ui/game/GameRanking/definition'

// フキダシ
export const commentBubbleLayout = defineLayout({
  key: 'commentBubble',
  loader: () => import('@/layout/CommentBubble.vue'),
  uis: [commentBubbleRuntime, characterStageRuntime],
})

// ゲームランキング
export const gameRankingLayout = defineLayout({
  key: 'gameRanking',
  loader: () => import('@/layout/GameRanking.vue'),
  uis: [gameRankingRuntime],
})

// おみくじ
export const kujibikiPanelLayout = defineLayout({
  key: 'kujibikiPanel',
  loader: () => import('@/layout/KujibikiPanel.vue'),
  uis: [kujibikiPanelRuntime, characterStageRuntime],
})

/** 本体のレイアウトすべて(開発用の全部入り registerAll が使う) */
export const coreLayouts = [commentBubbleLayout, gameRankingLayout, kujibikiPanelLayout] as const
