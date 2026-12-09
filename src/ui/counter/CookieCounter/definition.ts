// src/ui/counter/CookieCounter/definition.ts
import { defineUiRuntime } from '@/register/define/defineUi'
import { registerStandardCookieComponents } from '@/ui/counter/CookieCounter/components/standard/register'

export const cookieCounterRuntime = defineUiRuntime({
  kind: 'cookieCounter',
  icon: 'Hash',
  messageSpec: { bubble: false, slots: {} },
  loader: () => import('@/ui/counter/CookieCounter/CookieCounter.vue'),
  registerComponents: (select) => registerStandardCookieComponents(select),
})
