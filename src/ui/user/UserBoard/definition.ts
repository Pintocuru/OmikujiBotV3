// src/ui/user/UserBoard/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerStandardBoardComponents } from '@/ui/user/UserBoard/components/standard/register'

export const userBoardRuntime = defineUiRuntime({
  kind: 'userBoard',
  icon: 'Users',
  loader: () => import('@/ui/user/UserBoard/UserBoard.vue'),
  messageSpec: { bubble: false, slots: {} },
  registerComponents: (select) => registerStandardBoardComponents(select),
})
