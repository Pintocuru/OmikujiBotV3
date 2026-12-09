// packages/OmikujiBot/manifest.ts
// このパッケージが使うもの(ここに書いたものだけが登録・同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { commentBubbleLayout } from '@/layout/commentBubble.layout'
import { gameRankingLayout } from '@/layout/gameRanking.layout'
import { cookieCounterLayout } from '@/layout/cookieCounter.layout'
import { kujibikiPanelLayout } from '@/layout/kujibikiPanel.layout'
import { userCommentLayout } from '@/layout/userComment.layout'
import { userBoardLayout } from '@/layout/userBoard.layout'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'
import { commentBotGame } from '@/games/scripts/tool/CommentBot/definition'

export const manifest = defineManifest({
  layouts: [
    commentBubbleLayout,
    gameRankingLayout,
    kujibikiPanelLayout,
    cookieCounterLayout,
    userCommentLayout,
    userBoardLayout,
  ],
  games: [gouseiSuikaGame, commentBotGame],
  componentSets: {
    commentBubble: ['bubble'],
    gameRanking: ['standard'],
    cookieCounter: ['standard'],
    kujibikiPanel: ['standard'],
    userComment: ['standard'],
    userBoard: ['standard'],
  },
})
