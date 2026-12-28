// src/register/manifest/coreManifest.ts
// 本体の「全部入り」定義。全部入りエディター(src/main.ts)と、LiveConsole(src/console/main.ts)が使う。
// 配布パッケージは import しない(配布ビルドはコード分割をしないため、import すると全部同梱される)
import { defineManifest } from '@/register/manifest/defineManifest'
import { commentBubbleLayout } from '@/layout/commentBubble.layout'
import { gameRankingLayout } from '@/layout/gameRanking.layout'
import { cookieCounterLayout } from '@/layout/cookieCounter.layout'
import { kujibikiPanelLayout } from '@/layout/kujibikiPanel.layout'
import { userCommentLayout } from '@/layout/userComment.layout'
import { userBoardLayout } from '@/layout/userBoard.layout'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'
import { commentBotGame } from '@/games/scripts/tool/CommentBot/definition'
import { userTagRegisterGame } from '@/games/scripts/tool/UserTagRegister/definition'
import { eventPadsView } from '@/console/control/EventPads/definition'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { gameLogView } from '@/console/log/GameLog/definition'
import { scoreRecordsView } from '@/console/log/ScoreRecords/definition'

/** 本体のレイアウトとゲームスクリプト(エディター定義は uiEditorAttachments から導出される) */
export const coreManifest = defineManifest({
  layouts: [
    commentBubbleLayout,
    gameRankingLayout,
    kujibikiPanelLayout,
    cookieCounterLayout,
    userCommentLayout,
    userBoardLayout,
  ],
  games: [gouseiSuikaGame, commentBotGame, userTagRegisterGame],
  componentSets: {
    commentBubble: ['bubble', 'mini'],
    gameRanking: ['standard'],
    cookieCounter: ['standard'],
    kujibikiPanel: ['standard'],
    userComment: ['standard'],
    userBoard: ['standard'],
  },
})

/** 本体のコンソール画面。タブの並び順は、この配列の並び順 */
export const coreConsoleViews = [
  eventPadsView, // パッド
  usersConsoleView, // リスナー閲覧
  gameLogView, // ゲームログ
  scoreRecordsView, // リスナーログ
]
