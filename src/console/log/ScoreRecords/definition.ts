// src/console/log/ScoreRecords/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const scoreRecordsView = defineConsoleView({
  key: 'scoreRecords',
  loader: () => import('./ScoreRecords.vue'),
  meta: {
    label: '得点・チームの記録',
    labelKey: 'scoreRecords.label',
    icon: 'Trophy',
    category: 'log',
    launch: 'embedded',
  },
})
