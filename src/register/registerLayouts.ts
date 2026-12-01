// src/register/registerLayouts.ts
// 開発用の全部入り registerAll が使う。配布パッケージは、マニフェストからレイアウトを登録する
import { registerLayout } from '@/ui/uiRegistry'
import { coreLayouts } from '@/layout/layouts'

export const registerAllLayouts = () =>
  registerLayout(Object.fromEntries(coreLayouts.map((layout) => [layout.key, layout.loader])))
