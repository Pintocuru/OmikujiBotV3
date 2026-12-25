// packages/GouseiSuika/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { gameRankingLayout } from '@/layout/gameRanking.layout'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'

export const manifest = defineManifest({
  layouts: [gameRankingLayout],
  componentSets: { gameRanking: ['standard'] },
  games: [gouseiSuikaGame],
})
