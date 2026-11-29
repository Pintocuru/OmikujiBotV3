// packages/OmikujiBot/register.test.ts
// 配布パッケージ(registerAll を通らない)の登録でも、同期漏れとアイコン欠けがないことを検査する
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { registerMain } from './register'
import { registerUiEditors } from '@/register/defineUi'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { characterStageUi } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleUi } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelUi } from '@/ui/bot/KujibikiPanel/definition'
import { gameRankingUi } from '@/ui/game/GameRanking/definition'
import { getRegisteredUiKinds } from '@/ui/uiRegistry'
import { uiKindIcons } from '@/maps/OmikujiData'

describe('packages/OmikujiBot の登録(main + editor)', () => {
  registerMain()
  registerUiEditors([characterStageUi, commentBubbleUi, gameRankingUi, kujibikiPanelUi])

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('4 種の UI が、アイコン付きで登録されている', () => {
    const kinds = ['characterStage', 'commentBubble', 'gameRanking', 'kujibikiPanel']
    expect(getRegisteredUiKinds().sort()).toEqual(kinds)
    for (const kind of kinds) expect(uiKindIcons[kind]).toBeTruthy()
  })
})
