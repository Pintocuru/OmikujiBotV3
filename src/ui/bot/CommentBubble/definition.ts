// src/ui/bot/CommentBubble/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerBubbleBubbleComponents } from '@/ui/bot/CommentBubble/components/bubble/register'
import { registerMessageBoardBubbleComponents } from '@/ui/bot/CommentBubble/components/messageBoard/register'

export const commentBubbleRuntime = defineUiRuntime({
  kind: 'commentBubble',
  loader: () => import('@/ui/bot/CommentBubble/CommentBubble.vue'),
  registerComponents: (select) => {
    registerBubbleBubbleComponents(select)
    registerMessageBoardBubbleComponents(select)
  },
})
