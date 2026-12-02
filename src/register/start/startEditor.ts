// src/register/startEditor.ts
// エディターの入口。登録(エディター定義の過不足の検査を含む)と、window.OmikujiBot.mountEditor の設定を行う
// エディター定義は manifest のレイアウトから導出し、uiEditorAttachments の添付表から解決する
// (Product 固有 UI を使うパッケージは、この import の前に @product 側の添付登録を読み込むこと)
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import type { Manifest } from '@/register/manifest/defineManifest'
import { registerForEditor } from '@/register/manifest/registerManifest'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'

export const startEditor = (
  manifest: Manifest,
  App: Parameters<typeof createAppNotOneSDK>[0]
) => {
  registerForEditor(manifest, resolveManifestEditors(manifest))
  window.OmikujiBot = window.OmikujiBot ?? {}
  window.OmikujiBot.mountEditor = () => {
    createAppNotOneSDK(App)
  }
}
