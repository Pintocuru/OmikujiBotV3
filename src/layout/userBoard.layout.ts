// src/layout/userBoard.layout.ts
import { defineLayout } from '@/register/define/defineLayout'
import { userBoardRuntime } from '@/ui/user/UserBoard/definition'

export const userBoardLayout = defineLayout({
  key: 'userBoard',
  loader: () => import('@/layout/UserBoard.vue'),
  uis: [userBoardRuntime],
})
