// src/console/control/EventPads/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const eventPadsView = defineConsoleView({
  key: 'eventPads',
  loader: () => import('./EventPads.vue'),
  meta: {
    label: 'ポン出し',
    labelKey: 'console.views.eventPads.label',
    icon: 'Zap',
    category: 'control',
    launch: 'embedded',
  },
})
