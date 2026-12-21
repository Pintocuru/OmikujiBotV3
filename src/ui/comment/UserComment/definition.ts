// src/ui/comment/UserComment/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerStandardUserCommentComponents } from '@/ui/comment/UserComment/components/standard/register'
import { UserCommentSlotKeys } from '@/types/generator/scripts/BotMessageSlotMap'

export const userCommentRuntime = defineUiRuntime({
  kind: 'userComment',
  icon: 'MessagesSquare',
  loader: () => import('@/ui/comment/UserComment/UserComment.vue'),
  // 表示は slots のみ(reply)。投稿は投稿stepが担う
  messageSpec: { bubble: false, slots: UserCommentSlotKeys },
  registerComponents: (select) => registerStandardUserCommentComponents(select),
})
