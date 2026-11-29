// src/ui/bot/CommentBubble/definition.ts
import { defineUi } from '@/register/defineUi'
import { registerBubbleBubbleComponents } from '@/ui/bot/CommentBubble/components/bubble/register'
import { registerMessageBoardBubbleComponents } from '@/ui/bot/CommentBubble/components/messageBoard/register'

export const commentBubbleUi = defineUi({
  kind: 'commentBubble',
  icon: 'MessageSquare',
  loader: () => import('@/ui/bot/CommentBubble/CommentBubble.vue'),
  editor: () => import('@/ui/bot/CommentBubble/editor/CommentBubbleEditor.vue'),
  registerComponents: () => {
    registerBubbleBubbleComponents()
    registerMessageBoardBubbleComponents()
  },
})
