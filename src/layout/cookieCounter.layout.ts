// src/layout/cookieCounter.layout.ts
import { defineLayout } from '@/register/define/defineLayout'
import { cookieCounterRuntime } from '@/ui/counter/CookieCounter/definition'

export const cookieCounterLayout = defineLayout({
  key: 'cookieCounter',
  category: 'main',
  loader: () => import('@/layout/CookieCounter.vue'),
  uis: [cookieCounterRuntime],
})
