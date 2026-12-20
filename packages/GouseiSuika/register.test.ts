// packages/GouseiSuika/register.test.ts
// 配布パッケージ(registerAll を通らない)の登録でも、同期漏れとアイコン欠けがないことを検査する
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { manifest } from './manifest'
import { collectManifestEditorProblems, registerForEditor } from '@/register/manifest/registerManifest'
import { collectPresetProblems } from '@tools/JsonMerge/presetBuildCheck'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import { getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getLayoutUis } from '@/ui/uiLayoutMap'
import { getUiComponentSets } from '@/ui/common/uiComponentRegistry'

const editors = resolveManifestEditors(manifest)

describe('packages/GouseiSuika の登録(main + editor)', () => {
  registerForEditor(manifest, editors)

  it('エディター定義に過不足がない', () => {
    expect(collectManifestEditorProblems(manifest, editors)).toEqual([])
  })

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('gameRanking の UI とレイアウトだけが登録されている', () => {
    expect(getRegisteredUiKinds()).toEqual(['gameRanking'])
    expect(getRegisteredLayoutKeys()).toEqual(['gameRanking'])
    expect(getLayoutUis('gameRanking')).toEqual(['gameRanking'])
    expect(Object.keys(getUiComponentSets('gameRanking'))).toEqual(['standard'])
  })

  it('ビルドで同梱されるデータ(jsonMerge の取り込み後)が、このパッケージの登録内容で動く', async () => {
    expect(await collectPresetProblems('GouseiSuika.json', import.meta.url)).toEqual([])
  })
})
