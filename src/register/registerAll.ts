// src/register/registerAll.ts
import { registerAllGameScripts } from '@/register/registerGameScripts'
import { registerAllLayouts } from './registerLayouts'
import { registerAllUi } from './registerUi'
import { registerAllUiEditor } from './registerUiEditor'

export const registerAll = () => {
  // UI・レイアウト・gameScript の登録(ジェネレーターと共通)
  registerAllLayouts()
  registerAllUi()
  registerAllUiEditor()
  registerAllGameScripts()
}
