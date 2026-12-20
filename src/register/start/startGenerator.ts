// src/register/start/startGenerator.ts
// 配信画面(OBS)の入口。登録と、window.OmikujiBot.mountGenerator の設定をまとめて行う
// (共通の entry の index.html が window.OmikujiBot.mountGenerator を呼ぶ)
import { createAppOneSDK } from '@/common/EntryCore/core'
import { showStartupError } from '@/common/EntryCore/startupError'
import type { Manifest } from '@/register/manifest/defineManifest'
import { registerForGenerator } from '@/register/manifest/registerManifest'

export const startGenerator = (manifest: Manifest, App: Parameters<typeof createAppOneSDK>[0]) => {
  window.OmikujiBot = window.OmikujiBot ?? {}
  try {
    registerForGenerator(manifest)
  } catch (error) {
    // 登録の失敗を投げっぱなしにすると、入口には「mountGenerator が見つかりません」しか残らない。
    // 原因を画面に出す mountGenerator を渡して、OBS 上でも気づけるようにする
    console.error('[startGenerator] 登録に失敗しました:', error)
    window.OmikujiBot.mountGenerator = () => showStartupError(error)
    return
  }
  window.OmikujiBot.mountGenerator = () => {
    createAppOneSDK(App)
  }
}
