// src/register/startEditor.ts
// エディターの入口。登録(エディター定義の過不足の検査を含む)と、window.OmikujiBot.mountEditor の設定を行う
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import type { Manifest } from '@/register/defineManifest'
import type { UiDefinition } from '@/register/defineUi'
import { registerForEditor } from '@/register/registerManifest'

export const startEditor = (
  manifest: Manifest,
  editors: readonly UiDefinition[],
  App: Parameters<typeof createAppNotOneSDK>[0]
) => {
  registerForEditor(manifest, editors)
  window.OmikujiBot = window.OmikujiBot ?? {}
  window.OmikujiBot.mountEditor = () => {
    createAppNotOneSDK(App)
  }
}
