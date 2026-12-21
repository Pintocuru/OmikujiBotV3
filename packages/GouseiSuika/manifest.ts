// packages/GouseiSuika/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { gameRankingLayout } from '@/layout/gameRanking.layout'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'

export const manifest = defineManifest({
  layouts: [gameRankingLayout],
  componentSets: { gameRanking: ['standard'] },
  // commentBubble 宛ての message step は表示せず、わんコメへの投稿・読み上げだけに使う
  // (画面はランキングだけ。フキダシ表示は GreedyChocolate など commentBubble を持つレイアウト側の役目)
  postOnlyUis: ['commentBubble'],
  games: [gouseiSuikaGame],
})
