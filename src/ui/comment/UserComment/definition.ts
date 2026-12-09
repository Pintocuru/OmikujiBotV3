// src/ui/comment/UserComment/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerStandardUserCommentComponents } from '@/ui/comment/UserComment/components/standard/register'

export const userCommentRuntime = defineUiRuntime({
  kind: 'userComment',
  icon: 'MessagesSquare',
  loader: () => import('@/ui/comment/UserComment/UserComment.vue'),
  messageSpec: { bubble: 'comment', slots: {} },
  registerComponents: (select) => registerStandardUserCommentComponents(select),
})
