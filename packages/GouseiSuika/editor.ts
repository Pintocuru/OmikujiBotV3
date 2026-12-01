// packages/GouseiSuika/editor.ts
import EditorApp from '@/editor/App.vue'
import { startEditor } from '@/register/startEditor'
import { gameRankingUi } from '@/ui/game/GameRanking/definition'
import { manifest } from './manifest'
import '@assets/styles/DaisyUi.css'

// エディターは、マニフェストのレイアウトが使う UI と過不足なく対応している必要がある(ずれると起動時に例外)
startEditor(manifest, [gameRankingUi], EditorApp)
