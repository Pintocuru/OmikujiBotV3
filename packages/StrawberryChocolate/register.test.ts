// packages/StrawberryChocolate/register.test.ts
// 配布パッケージの登録に、同期漏れとエディターの過不足がないことを検査する
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { manifest } from './manifest'
import { collectManifestEditorProblems, registerForEditor } from '@/register/registerManifest'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { characterStageUi } from '@/ui/bot/CharacterStage/definition'
import { commentBubbleUi } from '@/ui/bot/CommentBubble/definition'
import { getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getLayoutUis } from '@/ui/uiLayoutMap'

const editors = [commentBubbleUi, characterStageUi]

describe('packages/StrawberryChocolate の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('commentBubble レイアウトと、その UI だけが登録されている', () => {
    expect(getRegisteredUiKinds().sort()).toEqual(['characterStage', 'commentBubble'])
    expect(getRegisteredLayoutKeys()).toEqual(['commentBubble'])
    expect(getLayoutUis('commentBubble')).toEqual(['commentBubble', 'characterStage'])
  })
})
