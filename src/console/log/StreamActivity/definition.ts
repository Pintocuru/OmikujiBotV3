// src/console/log/StreamActivity/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const streamActivityView = defineConsoleView({
  key: 'streamActivity',
  loader: () => import('./StreamActivity.vue'),
  meta: {
    label: '活動の記録',
    icon: 'Activity',
    category: 'log',
    launch: 'embedded',
  },
})
