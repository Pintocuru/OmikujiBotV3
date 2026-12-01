// packages/OmikujiBot/editor.ts
import EditorApp from '@/editor/App.vue'
import { startEditor } from '@/register/startEditor'
import { characterStageUi } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleUi } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelUi } from '@/ui/bot/KujibikiPanel/definition'
import { gameRankingUi } from '@/ui/game/GameRanking/definition'
import { manifest } from './manifest'
import '@assets/styles/DaisyUi.css'

// エディターは、マニフェストのレイアウトが使う UI と過不足なく対応している必要がある(ずれると起動時に例外)
startEditor(manifest, [characterStageUi, commentBubbleUi, gameRankingUi, kujibikiPanelUi], EditorApp)
