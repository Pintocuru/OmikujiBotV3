// src/register/startConsole.ts
// LiveConsole の入口。登録と、window.OmikujiBot.mountConsole の設定を行う
import { createBaseApp } from '@/common/EntryCore/core'
import type { Manifest } from '@/register/defineManifest'
import { registerForConsole } from '@/register/registerManifest'

export const startConsole = (manifest: Manifest, App: Parameters<typeof createBaseApp>[0]) => {
  registerForConsole(manifest)
  window.OmikujiBot = window.OmikujiBot ?? {}
  window.OmikujiBot.mountConsole = () => {
    createBaseApp(App).mount('#App')
  }
}
