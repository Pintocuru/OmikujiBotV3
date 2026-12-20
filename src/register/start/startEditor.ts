// src/register/start/startEditor.ts
// エディターの入口。登録(エディター定義の過不足の検査を含む)と、window.OmikujiBot.mountEditor の設定を行う
// エディター定義は manifest のレイアウトから導出し、uiEditorAttachments の添付表から解決する
// (Product 固有 UI を使うパッケージは、この import の前に @product 側の添付登録を読み込むこと)
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import { showStartupError } from '@/common/EntryCore/startupError'
import type { Manifest } from '@/register/manifest/defineManifest'
import { registerForEditor } from '@/register/manifest/registerManifest'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'

export const startEditor = (manifest: Manifest, App: Parameters<typeof createAppNotOneSDK>[0]) => {
  window.OmikujiBot = window.OmikujiBot ?? {}
  try {
    registerForEditor(manifest, resolveManifestEditors(manifest))
  } catch (error) {
    // 登録の失敗を投げっぱなしにすると、入口には「mountEditor が見つかりません」しか残らないため、原因を画面に出す
    console.error('[startEditor] 登録に失敗しました:', error)
    window.OmikujiBot.mountEditor = () => showStartupError(error)
    return
  }
  window.OmikujiBot.mountEditor = () => {
    createAppNotOneSDK(App)
  }
}
