// src/console/control/EventPads/definition.ts
import { defineConsoleView } from '@/register/defineConsoleView'

export const eventPadsView = defineConsoleView({
  key: 'eventPads',
  loader: () => import('./EventPads.vue'),
  meta: { label: 'ポン出し', icon: 'Zap', category: 'control', launch: 'embedded' },
})
