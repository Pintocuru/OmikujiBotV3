// packages/GouseiSuika/console.ts
import LiveConsole from '@/console/App.vue'
import { startConsole } from '@/register/start/startConsole'
import { gameLogView } from '@/console/log/GameLog/definition'
import '@assets/styles/DaisyUi.css'

// このパッケージに同梱する画面
startConsole([gameLogView], LiveConsole)
