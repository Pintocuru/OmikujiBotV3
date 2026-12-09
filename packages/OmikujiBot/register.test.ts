// packages/OmikujiBot/register.test.ts
// 配布パッケージ(registerAll を通らない)の登録でも、同期漏れとアイコン欠けがないことを検査する
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { manifest } from './manifest'
import { collectManifestEditorProblems, registerForEditor } from '@/register/manifest/registerManifest'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import { getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getLayoutUis } from '@/ui/uiLayoutMap'

const editors = resolveManifestEditors(manifest)

import { uiKindIcons } from '@/maps/OmikujiData'

describe('packages/OmikujiBot の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('7 種の UI が、アイコン付きで登録されている', () => {
    const kinds = [
      'characterStage',
      'commentBubble',
      'cookieCounter',
      'gameRanking',
      'kujibikiPanel',
      'userBoard',
      'userComment',
    ]
    expect(getRegisteredUiKinds().sort()).toEqual(kinds)
    for (const kind of kinds) expect(uiKindIcons[kind]).toBeTruthy()
  })

  it('6 つのレイアウトが登録され、使う UI がマニフェストから導出される', () => {
    expect(getRegisteredLayoutKeys().sort()).toEqual([
      'commentBubble',
      'cookieCounter',
      'gameRanking',
      'kujibikiPanel',
      'userBoard',
      'userComment',
    ])
    expect(getLayoutUis('commentBubble')).toEqual(['commentBubble', 'characterStage'])
    expect(getLayoutUis('gameRanking')).toEqual(['gameRanking'])
    expect(getLayoutUis('cookieCounter')).toEqual(['cookieCounter'])
    expect(getLayoutUis('kujibikiPanel')).toEqual(['kujibikiPanel', 'characterStage'])
    expect(getLayoutUis('userBoard')).toEqual(['userBoard'])
    expect(getLayoutUis('userComment')).toEqual(['userComment'])
  })
})
