// src/console/control/UsersConsole/definition.ts
import { defineConsoleView } from '@/register/define/defineConsoleView'

export const usersConsoleView = defineConsoleView({
  key: 'usersConsole',
  loader: () => import('./UsersConsole.vue'),
  meta: {
    labelKey: 'usersConsole.label',
    label: 'ユーザー操作',
    icon: 'Users',
    category: 'control',
    launch: 'embedded',
  },
})
