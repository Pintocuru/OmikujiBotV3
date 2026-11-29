// packages/OmikujiBot/console.ts
import LiveConsole from '@/console/App.vue'
import { createBaseApp } from '@/common/EntryCore/core'
import { registerConsoleViewDefinitions } from '@/register/defineConsoleView'
import { eventPadsView } from '@/console/control/EventPads/definition'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { gameLogView } from '@/console/log/GameLog/definition'
import '@assets/styles/DaisyUi.css'

// コンソール
// control → log の順(game はまだない)
registerConsoleViewDefinitions([eventPadsView, usersConsoleView, gameLogView])

window.OmikujiBot = window.OmikujiBot ?? {}
window.OmikujiBot.mountConsole = () => {
  createBaseApp(LiveConsole).mount('#App')
}
