// packages/ShoshunOmikuji/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { kujibikiPanelLayout } from '@/layout/kujibikiPanel.layout'

// 標準の表示セットだけを同梱する
export const manifest = defineManifest({
  layouts: [kujibikiPanelLayout],
  componentSets: { kujibikiPanel: ['standard'] },
})
