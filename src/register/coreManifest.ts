// src/register/coreManifest.ts
// 本体の「全部入り」定義。全部入りエディター(src/main.ts)と、LiveConsole(src/console/main.ts)が使う。
// 配布パッケージは import しない(配布ビルドはコード分割をしないため、import すると全部同梱される)
import type { KnownUiKind } from '@/types/OmikujiData'
import { defineManifest } from '@/register/defineManifest'
import type { UiDefinition } from '@/register/defineUi'
import { commentBubbleLayout } from '@/layout/commentBubble.layout'
import { gameRankingLayout } from '@/layout/gameRanking.layout'
import { kujibikiPanelLayout } from '@/layout/kujibikiPanel.layout'
import { characterStageUi } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleUi } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelUi } from '@/ui/bot/KujibikiPanel/definition'
import { gameRankingUi } from '@/ui/game/GameRanking/definition'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'
import { commentBotGame } from '@/games/scripts/tool/CommentBot/definition'
import { eventPadsView } from '@/console/control/EventPads/definition'
import { usersConsoleView } from '@/console/control/UsersConsole/definition'
import { gameLogView } from '@/console/log/GameLog/definition'

/** 本体のレイアウトとゲームスクリプト */
export const coreManifest = defineManifest({
  layouts: [commentBubbleLayout, gameRankingLayout, kujibikiPanelLayout],
  games: [gouseiSuikaGame, commentBotGame],
})

/** 本体の UI(KnownUiKind の追加漏れは型エラーになる) */
const knownUiDefinitions = {
  characterStage: characterStageUi,
  commentBubble: commentBubbleUi,
  gameRanking: gameRankingUi,
  kujibikiPanel: kujibikiPanelUi,
} satisfies Record<KnownUiKind, UiDefinition>

/** 本体のエディター定義(coreManifest のレイアウトが使う UI と過不足なく対応する) */
export const coreEditors: readonly UiDefinition[] = Object.values(knownUiDefinitions)

/** 本体のコンソール画面。タブの並び順は、この配列の並び順 */
export const coreConsoleViews = [eventPadsView, usersConsoleView, gameLogView]
