// src/register/start/startGenerator.ts
// 配信画面(OBS)の入口。登録と、window.OmikujiBot.mountGenerator の設定をまとめて行う
// (共通の entry の index.html が window.OmikujiBot.mountGenerator を呼ぶ)
import { createAppOneSDK } from '@/common/EntryCore/core'
import type { Manifest } from '@/register/manifest/defineManifest'
import { registerForGenerator } from '@/register/manifest/registerManifest'

export const startGenerator = (manifest: Manifest, App: Parameters<typeof createAppOneSDK>[0]) => {
  registerForGenerator(manifest)
  window.OmikujiBot = window.OmikujiBot ?? {}
  window.OmikujiBot.mountGenerator = () => {
    createAppOneSDK(App)
  }
}
