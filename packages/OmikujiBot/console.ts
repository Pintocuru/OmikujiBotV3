// packages/OmikujiBot/console.ts
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { eventPadsView } from '@/console/control/EventPads/definition'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { gameLogView } from '@/console/log/GameLog/definition'
import '@assets/styles/DaisyUi.css'

// コンソール: control → log の順(game はまだない)
startConsole([eventPadsView, usersConsoleView, gameLogView], LiveConsole)
