// src/register/start/startConsole.ts

// LiveConsole の入口。コンソール画面の登録と、window.OmikujiBot.mountConsole の設定を行う

// (コンソール画面はマニフェストに入れず、ここに別に渡す。タブの並び順は、配列の並び順)

import i18n from '@/i18n/consoleI18n'

import { createBaseApp } from '@/common/EntryCore/core'

import { registerConsoleViewDefinitions, type ConsoleViewDefinition } from '@/register/define/defineConsoleView'

export const startConsole = (views: readonly ConsoleViewDefinition[], App: Parameters<typeof createBaseApp>[0]) => {

  registerConsoleViewDefinitions(views)

  window.OmikujiBot = window.OmikujiBot ?? {}

  window.OmikujiBot.mountConsole = () => {

    const app = createBaseApp(App)

    app.use(i18n)

    app.mount('#App')

  }

}
