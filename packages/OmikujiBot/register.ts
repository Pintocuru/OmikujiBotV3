// packages/OmikujiBot/register.ts
// 配信画面(main.ts)用の登録。エディターは含めない(配布ビルドはコード分割をしないため、import すると同梱される)
import { registerUiRuntimes } from '@/register/defineUi'
import { registerAllLayouts } from '@/register/registerLayouts'
import { registerGameScriptDefinitions } from '@/register/defineGameScript'
import { characterStageRuntime } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleRuntime } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelRuntime } from '@/ui/bot/KujibikiPanel/definition'
import { gameRankingRuntime } from '@/ui/game/GameRanking/definition'
import { gouseiSuikaGame } from '@/games/scripts/game/GouseiSuika/definition'
import { commentBotGame } from '@/games/scripts/tool/CommentBot/definition'

export const registerMain = () => {
  registerAllLayouts()
  registerUiRuntimes([characterStageRuntime, commentBubbleRuntime, gameRankingRuntime, kujibikiPanelRuntime])
  registerGameScriptDefinitions([gouseiSuikaGame, commentBotGame])
}
