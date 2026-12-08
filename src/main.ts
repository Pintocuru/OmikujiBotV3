// src/main.ts
import App from './editor/App.vue'
import { createAppNotOneSDK } from '@/common/EntryCore/editorCore'
import { coreManifest } from '@/register/manifest/coreManifest'
import { registerForEditor } from '@/register/manifest/registerManifest'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import { showProductPresets } from '@/common/AppEnv'
import '@assets/styles/DaisyUiAll.css'

if (import.meta.env.DEV && showProductPresets) {
  // 開発用は Product 側の登録入口が本体登録も含めて行う(src/console/main.ts と同じ方式)
  const { registerAllPrivate } = await import('@product/register/registerPrivate')
  registerAllPrivate()
} else {
  registerForEditor(coreManifest, resolveManifestEditors(coreManifest))
}

createAppNotOneSDK(App)
