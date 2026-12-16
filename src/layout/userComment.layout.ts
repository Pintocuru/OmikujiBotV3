// src/layout/userComment.layout.ts
// ユーザーコメントのレイアウト
import { defineLayout } from '@/register/define/defineLayout'
import { userCommentRuntime } from '@/ui/comment/UserComment/definition'

export const userCommentLayout = defineLayout({
  key: 'userComment',
  category: 'main',
  loader: () => import('@/layout/UserComment.vue'),
  uis: [userCommentRuntime],
})
