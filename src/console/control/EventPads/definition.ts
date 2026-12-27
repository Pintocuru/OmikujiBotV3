// src/console/control/EventPads/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const eventPadsView = defineConsoleView({
  key: 'eventPads',
  loader: () => import('./EventPads.vue'),
  meta: {
    label: 'ポン出し',
    labelKey: 'eventPads.label',
    icon: 'Zap',
    category: 'control',
    launch: 'embedded',
    windowSize: { width: 480, height: 560 }, // 画面内の「別ウィンドウで開く」で使う
  },
})
