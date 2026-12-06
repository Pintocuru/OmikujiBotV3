// src/console/log/GameLog/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const gameLogView = defineConsoleView({
  key: 'gameLog',
  loader: () => import('./GameLog.vue'),
  meta: {
    label: 'ゲームログ',
    labelKey: 'gameLog.label',
    icon: 'FileText',
    category: 'log',
    launch: 'embedded',
  },
})
