// src/console/log/GameLog/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const gameLogView = defineConsoleView({
  key: 'gameLog',
  loader: () => import('./GameLog.vue'),
  meta: {
    label: 'ゲームの記録',
    labelKey: 'console.views.gameLog.label',
    icon: 'FileText',
    category: 'log',
    launch: 'embedded',
  },
})
