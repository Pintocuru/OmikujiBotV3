// src/ui/bot/CommentBubble/definition.ts
import { defineUiRuntime, withUiEditor } from '@/register/defineUi'
import { registerBubbleBubbleComponents } from '@/ui/bot/CommentBubble/components/bubble/register'
import { registerMessageBoardBubbleComponents } from '@/ui/bot/CommentBubble/components/messageBoard/register'

export const commentBubbleRuntime = defineUiRuntime({
  kind: 'commentBubble',
  loader: () => import('@/ui/bot/CommentBubble/CommentBubble.vue'),
  registerComponents: () => {
    registerBubbleBubbleComponents()
    registerMessageBoardBubbleComponents()
  },
})

export const commentBubbleUi = /* @__PURE__ */ withUiEditor(
  commentBubbleRuntime,
  () => import('@/ui/bot/CommentBubble/editor/CommentBubbleEditor.vue')
)
