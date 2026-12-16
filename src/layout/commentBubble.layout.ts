// src/layout/commentBubble.layout.ts
// フキダシのレイアウト。レイアウト → UI の対応表は、uis から導出される
// (1 レイアウト 1 ファイルにしているのは、使わないレイアウトのコードを配布ビルドに入れないため)
import { defineLayout } from '@/register/define/defineLayout'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleRuntime } from '@/ui/bot/CommentBubble/definition'

export const commentBubbleLayout = defineLayout({
  key: 'commentBubble',
  category: 'main',
  loader: () => import('@/layout/CommentBubble.vue'),
  uis: [commentBubbleRuntime, characterStageRuntime],
})
