// packages/UserScore/console.ts

import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { scoreRecordsView } from '@/console/log/ScoreRecords/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面 (ユーザー操作と、その得点・チームの記録)
startConsole([usersConsoleView, scoreRecordsView], LiveConsole)
