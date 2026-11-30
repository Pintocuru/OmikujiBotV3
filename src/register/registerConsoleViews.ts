// src/register/registerConsoleViews.ts
// 開発用(src/console/main.ts)の「全部入り」登録。配布パッケージは packages/*/console.ts で、必要な画面だけを登録する
import { registerConsoleViewDefinitions } from '@/register/defineConsoleView'
import { eventPadsView } from '@/console/control/EventPads/definition'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { gameLogView } from '@/console/log/GameLog/definition'

/** タブの並び順は、この配列の並び順 */
export const registerAllConsoleViews = () =>
  registerConsoleViewDefinitions([eventPadsView, usersConsoleView, gameLogView])
