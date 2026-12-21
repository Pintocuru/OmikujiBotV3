// src/register/manifest/manifest.test.ts
// マニフェストからの登録(レイアウト・UI・対応表・エディターの過不足・componentSets)を検査する
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { defineLayout } from '@/register/define/defineLayout'
import { defineManifest } from './defineManifest'
import { defineUiRuntime, registerUiRuntimes, withUiEditor } from '@/register/define/defineUi'
import { commentBubbleRuntime } from '@/ui/bot/CommentBubble/definition'
import { kujibikiPanelRuntime } from '@/ui/bot/KujibikiPanel/definition'
import {
  collectManifestComponentSetProblems,
  collectManifestEditorProblems,
  collectManifestPostOnlyProblems,
  collectManifestUis,
  registerForEditor,
  registerForGenerator,
} from './registerManifest'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import {
  registerUiComponents,
  getUiComponentSets,
  validateUiComponentSetSelection,
} from '@/ui/common/uiComponentRegistry'
import { getLayoutUis } from '@/ui/uiLayoutMap'
import { getPostOnlyUiKinds, getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getUiEditorEntries } from '@/editor/ui/uiEditorRegistry'

const loader = async () => ({ default: {} })
const runtimeA = defineUiRuntime({ kind: 'manifestTestA', loader })
const runtimeB = defineUiRuntime({ kind: 'manifestTestB', loader })
const editorA = withUiEditor(runtimeA, loader)
const editorB = withUiEditor(runtimeB, loader)

const layoutAB = defineLayout({ key: 'manifestTestAB', loader, uis: [runtimeA, runtimeB] })
const layoutA = defineLayout({ key: 'manifestTestOnlyA', loader, uis: [runtimeA] })
const manifest = defineManifest({ layouts: [layoutAB, layoutA], componentSets: {} })

describe('マニフェストの登録', () => {
  it('複数のレイアウトが同じ UI 定義を使っても、UI は 1 回だけ登録対象になる', () => {
    expect(collectManifestUis(manifest).map((ui) => ui.kind)).toEqual(['manifestTestA', 'manifestTestB'])
  })

  it('同じ kind を別の定義オブジェクトで書くと例外になる', () => {
    const another = defineUiRuntime({ kind: 'manifestTestA', loader })
    const bad = defineManifest({
      layouts: [layoutAB, defineLayout({ key: 'manifestTestBad', loader, uis: [another] })],
      componentSets: {},
    })
    expect(() => collectManifestUis(bad)).toThrow('manifestTestA')
  })

  it('配信画面側の登録で、レイアウトと対応表が導出される', () => {
    registerForGenerator(manifest)
    expect(getRegisteredLayoutKeys()).toEqual(expect.arrayContaining(['manifestTestAB', 'manifestTestOnlyA']))
    expect(getRegisteredUiKinds()).toEqual(expect.arrayContaining(['manifestTestA', 'manifestTestB']))
    expect(getLayoutUis('manifestTestAB')).toEqual(['manifestTestA', 'manifestTestB'])
    expect(getLayoutUis('manifestTestOnlyA')).toEqual(['manifestTestA'])
    expect(getLayoutUis('manifestTestUnknown')).toBeUndefined()
  })

  it('エディターが足りないと、レイアウトキーと UI kind を示して例外になる', () => {
    expect(collectManifestEditorProblems(manifest, [editorA])).toEqual([
      'manifestTestAB: manifestTestB のエディターが未登録',
    ])
    expect(() => registerForEditor(manifest, [editorA])).toThrow('manifestTestAB: manifestTestB のエディターが未登録')
  })

  it('どのレイアウトも使わないエディターは、過剰登録として例外になる', () => {
    const only = defineManifest({ layouts: [layoutA], componentSets: {} })
    expect(collectManifestEditorProblems(only, [editorA, editorB])).toEqual([
      'manifestTestB: どのレイアウトも使っていないエディターが渡されている(過剰登録)',
    ])
  })

  it('過不足がなければ、エディターまで登録される', () => {
    registerForEditor(manifest, [editorA, editorB])
    expect(Object.keys(getUiEditorEntries())).toEqual(expect.arrayContaining(['manifestTestA', 'manifestTestB']))
  })
})

describe('componentSets(UI 内コンポーネントのセット選択)', () => {
  it('CommentBubble の分割された登録関数でも、bubble だけを選択できる', () => {
    registerUiRuntimes([commentBubbleRuntime], { commentBubble: ['bubble'] })
    expect(Object.keys(getUiComponentSets('commentBubble'))).toEqual(['bubble'])
  })

  it('KujibikiPanel の分割された登録関数でも、standard だけを選択できる', () => {
    registerUiRuntimes([kujibikiPanelRuntime], { kujibikiPanel: ['standard'] })
    expect(Object.keys(getUiComponentSets('kujibikiPanel'))).toEqual(['standard'])
  })

  const registered: string[] = []
  const componentDef = (labelKey: string) => ({ labelKey, loader })
  const runtimeC = defineUiRuntime({
    kind: 'manifestTestC',
    loader,
    registerComponents: (select) => {
      registered.push([...select].sort().join(','))
      registerUiComponents('manifestTestC', { bubble: { standard: componentDef('standard') } }, select)
    },
  })
  const layoutC = defineLayout({ key: 'manifestTestC', loader, uis: [runtimeC] })

  it('セットを持つ UI の選択を省略すると例外になる', () => {
    expect(() => registerForGenerator(defineManifest({ layouts: [layoutC], componentSets: {} }))).toThrow(
      'Component set selection is required for manifestTestC'
    )
  })

  it('componentSets で選んだセットだけが渡される', () => {
    registerForGenerator(defineManifest({ layouts: [layoutC], componentSets: { manifestTestC: ['bubble'] } }))
    expect(registered.at(-1)).toBe('bubble')
  })

  it('空配列はセット未選択として例外になる', () => {
    expect(() =>
      registerForGenerator(defineManifest({ layouts: [layoutC], componentSets: { manifestTestC: [] } }))
    ).toThrow('Component set selection is required for manifestTestC')
  })

  it('select に存在しないセット名があれば例外になる', () => {
    const def = (labelKey: string) => ({ labelKey, loader })
    const sets = { setA: { a: def('a') }, setB: { b: def('b') } }
    expect(() => {
      registerUiComponents('manifestTestInvalid', sets, new Set(['setA', 'nope']))
      validateUiComponentSetSelection('manifestTestInvalid', new Set(['setA', 'nope']))
    }).toThrow('nope')
    registerUiComponents('manifestTestUI', sets, new Set(['setB']))
    validateUiComponentSetSelection('manifestTestUI', new Set(['setB']))
    expect(Object.keys(getUiComponentSets('manifestTestUI'))).toEqual(['setB'])
  })

  it('複数回に分けて登録されるセットも、全登録後にまとめて選択を検証できる', () => {
    const def = (labelKey: string) => ({ labelKey, loader })
    const selection = new Set(['bubble'])
    registerUiComponents('manifestTestSplit', { bubble: { standard: def('standard') } }, selection)
    registerUiComponents('manifestTestSplit', { setB: { b: def('b') } }, selection)
    expect(() => validateUiComponentSetSelection('manifestTestSplit', selection)).not.toThrow()
    expect(Object.keys(getUiComponentSets('manifestTestSplit'))).toEqual(['bubble'])
  })

  it('componentSets に存在しない UI kind を指定すると例外になる', () => {
    expect(() =>
      registerForGenerator(defineManifest({ layouts: [layoutC], componentSets: { manifestTestMissing: ['bubble'] } }))
    ).toThrow('manifestTestMissing')
  })

  it('componentSets が、レイアウトの uis に無い UI を指していると、レイアウトと対処を示して例外になる', () => {
    const bad = defineManifest({
      layouts: [layoutC],
      componentSets: { manifestTestC: ['bubble'], commentBubble: ['bubble'] },
    })
    const [problem] = collectManifestComponentSetProblems(bad)
    expect(problem).toContain('UI "commentBubble"')
    expect(problem).toContain('レイアウト(manifestTestC)の uis に含まれていません')
    expect(problem).toContain('componentSets から "commentBubble" を外してください')
    expect(problem).toContain('使われている UI: manifestTestC')
    expect(() => registerForGenerator(bad)).toThrow('componentSets から "commentBubble" を外してください')
  })

  it('componentSets の問題が無ければ空配列', () => {
    expect(
      collectManifestComponentSetProblems(
        defineManifest({ layouts: [layoutC], componentSets: { manifestTestC: ['bubble'] } })
      )
    ).toEqual([])
  })

  it('registerUiRuntimes を直接呼んでも、使われていない UI の例外に対処が付く', () => {
    expect(() => registerUiRuntimes([runtimeC], { commentBubble: ['bubble'] })).toThrow(
      'レイアウト定義の uis に "commentBubble" を追加する'
    )
  })

  it('resolveManifestEditors は、manifest のレイアウトからエディターを導出する', () => {
    const editorLayout = defineLayout({
      key: 'manifestTestEditorLayout',
      loader,
      uis: [commentBubbleRuntime, kujibikiPanelRuntime],
    })
    const editorManifest = defineManifest({ layouts: [editorLayout], componentSets: {} })
    const editors = resolveManifestEditors(editorManifest)
    expect(editors.map((e) => e.kind).sort()).toEqual(['commentBubble', 'kujibikiPanel'])
  })
})

describe('postOnlyUis(表示せず投稿だけに使う UI)', () => {
  it('登録され、表示 UI としては登録されない', () => {
    registerForGenerator(
      defineManifest({ layouts: [layoutA], componentSets: {}, postOnlyUis: ['manifestTestPostOnly'] })
    )
    expect(getPostOnlyUiKinds()).toContain('manifestTestPostOnly')
    expect(getRegisteredUiKinds()).not.toContain('manifestTestPostOnly')
  })

  it('レイアウトの uis にもある UI を宣言すると矛盾として例外になる', () => {
    const bad = defineManifest({ layouts: [layoutA], componentSets: {}, postOnlyUis: ['manifestTestA'] })
    const [problem] = collectManifestPostOnlyProblems(bad)
    expect(problem).toContain('postOnlyUis: UI "manifestTestA" はレイアウトの uis にも含まれています')
    expect(() => registerForGenerator(bad)).toThrow('postOnlyUis')
  })

  it('componentSets にもある UI を宣言すると矛盾として例外になる', () => {
    const bad = defineManifest({
      layouts: [layoutA],
      componentSets: { manifestTestPostOnly: ['bubble'] },
      postOnlyUis: ['manifestTestPostOnly'],
    })
    expect(collectManifestPostOnlyProblems(bad)[0]).toContain('componentSets にも書かれています')
  })

  it('問題が無ければ空配列', () => {
    expect(
      collectManifestPostOnlyProblems(
        defineManifest({ layouts: [layoutA], componentSets: {}, postOnlyUis: ['manifestTestPostOnly'] })
      )
    ).toEqual([])
  })
})
