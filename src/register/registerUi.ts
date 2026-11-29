// src/register/registerUi.ts
// UI 関係の登録をすべてこのファイルに集約する窓口
import type { KnownUiKind } from '@/types/OmikujiData'
import { registerUiDefinitions, type UiDefinition } from '@/register/defineUi'
import { characterStageUi } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleUi } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelUi } from '@/ui/bot/KujibikiPanel/definition'
import { gameRankingUi } from '@/ui/game/GameRanking/definition'

/** Public の UI 定義(KnownUiKind の追加漏れは型エラーになる) */
const knownUiDefinitions = {
  characterStage: characterStageUi,
  commentBubble: commentBubbleUi,
  gameRanking: gameRankingUi,
  kujibikiPanel: kujibikiPanelUi,
} satisfies Record<KnownUiKind, UiDefinition>

/** UI 種別・エディター・アイコン・コンポーネントの登録 */
export const registerAllUi = () => registerUiDefinitions(Object.values(knownUiDefinitions))
