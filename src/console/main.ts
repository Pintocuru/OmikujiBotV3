// src/console/main.ts
// LiveConsole のエントリーポイント。サーバー(プラグイン / 開発用 API)が必須。
import App from './App.vue'
import { createBaseApp } from '@/common/EntryCore/core'
import { registerAllConsoleViews } from '@/register/registerConsoleViews'
import '@assets/styles/DaisyUi.css'

if (import.meta.env.DEV) {
  // 開発用は Product 側の登録入口が本体登録も含めて行う(src/main.ts と同じ方式)
  const { registerAllPrivate } = await import('@product/register/registerPrivate')
  registerAllPrivate()
} else {
  registerAllConsoleViews()
}

createBaseApp(App).mount('#App')
