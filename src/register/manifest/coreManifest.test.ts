// src/register/manifest/coreManifest.test.ts
import { describe, it, expect, vi } from 'vitest'

// .vue の読み込みを避ける(登録の検証には不要)
vi.mock('@/common/buildValidation/guardedAsyncComponent', () => ({
  defineGuardedAsyncComponent: (loader: unknown) => loader,
}))

import { coreManifest, coreConsoleViews } from '@/register/manifest/coreManifest'
import { registerForEditor } from '@/register/manifest/registerManifest'
import { resolveManifestEditors } from '@/register/editor/uiEditorAttachments'
import { collectRegistrationProblems } from '@/register/checkRegistration'
import { registerUiDefinitions, defineUi } from '@/register/define/defineUi'
import { registerGameScriptDefinitions, defineGameScript } from '@/register/define/defineGameScript'
import { registerConsoleViewDefinitions, defineConsoleView } from '@/register/define/defineConsoleView'
import { knownUiKinds } from '@/types/OmikujiData'
import { getRegisteredUiKinds, getRegisteredLayoutKeys } from '@/ui/uiRegistry'
import { getLayoutUis, uiLayoutMap } from '@/ui/uiLayoutMap'
import { getUiEditorEntries } from '@/editor/ui/uiEditorRegistry'
import { uiKindIcons } from '@/maps/OmikujiData'
import { getRegisteredGameScriptKeys } from '@/games/gameScriptRegistry'
import { getConsoleViewKeys } from '@/console/consoleRegistry'
import { getUiComponentSets } from '@/ui/common/uiComponentRegistry'

describe('coreManifest(本体の全部入り)', () => {
  registerForEditor(coreManifest, resolveManifestEditors(coreManifest))
  registerConsoleViewDefinitions(coreConsoleViews) // コンソールはマニフェストに含まれない(console/main.ts が別に登録する)

  it('登録情報に同期漏れがない', () => {
    expect(collectRegistrationProblems()).toEqual([])
  })

  it('既知の UI がすべて登録されている', () => {
    const registered = getRegisteredUiKinds()
    for (const kind of knownUiKinds) {
      expect(registered).toContain(kind)
      expect(getUiEditorEntries()[kind]?.icon).toBe(uiKindIcons[kind])
    }
  })

  it('GameRanking の標準セットも選択されている', () => {
    expect(Object.keys(getUiComponentSets('gameRanking'))).toEqual(['standard'])
  })

  it('UserBoard は standard セットのみを登録する', () => {
    const sets = getUiComponentSets('userBoard')
    expect(Object.keys(sets)).toEqual(['standard'])
    expect(Object.keys(sets.standard ?? {}).sort()).toEqual(['podium', 'ranking', 'rankingPlain', 'rankingStrip'])
  })

  it('UserComment は standard セットのみを登録する', () => {
    const sets = getUiComponentSets('userComment')
    expect(Object.keys(sets)).toEqual(['standard'])
    expect(Object.keys(sets.standard ?? {})).toEqual(['standard'])
  })

  it('CookieCounter は standard セットのみを登録する', () => {
    const sets = getUiComponentSets('cookieCounter')
    expect(Object.keys(sets)).toEqual(['standard'])
    expect(Object.keys(sets.standard ?? {}).sort()).toEqual(['pixelBadge', 'puniBadge', 'sakura'])
  })

  it('KujibikiPanel は standard セットのみを登録する', () => {
    const sets = getUiComponentSets('kujibikiPanel')
    expect(Object.keys(sets)).toEqual(['standard'])
    expect(Object.keys(sets.standard ?? {}).sort()).toEqual(['omikuji', 'tarot'])
  })

  it('ゲームスクリプトとコンソール画面が登録されている', () => {
    expect(getRegisteredGameScriptKeys().sort()).toEqual(['CommentBot', 'GouseiSuika', 'UserTagRegister'])
    expect(getConsoleViewKeys()).toEqual(['eventPads', 'usersConsole', 'gameLog', 'scoreRecords'])
  })

  // ビルドツール(Node)は registry を import できず、静的な uiLayoutMap を使う。導出結果とずれていないことを守る
  it('導出したレイアウトの対応表が、ビルドツール用の静的な表と一致する', () => {
    expect(getRegisteredLayoutKeys().sort()).toEqual(Object.keys(uiLayoutMap).sort())
    for (const layout of coreManifest.layouts) {
      expect(getLayoutUis(layout.key)).toEqual(uiLayoutMap[layout.key])
    }
  })
})

describe('定義の登録ヘルパー', () => {
  it('UI の kind が重複したら例外を投げる', () => {
    const def = defineUi({
      kind: 'testDup',
      icon: 'Package',
      loader: async () => ({ default: {} }),
      editor: async () => ({ default: {} }),
    })
    expect(() => registerUiDefinitions([def, def], {})).toThrow('testDup')
  })

  it('ゲームスクリプトの key が重複したら例外を投げる', () => {
    const def = defineGameScript({
      key: 'TestDup',
      loader: async () => ({ default: {} as never }),
      meta: { inputs: [], outputs: [] } as never,
      icon: 'Package',
    })
    expect(() => registerGameScriptDefinitions([def, def])).toThrow('TestDup')
  })

  it('コンソール画面の key が重複したら例外を投げる', () => {
    const def = defineConsoleView({
      key: 'testDup',
      loader: async () => ({ default: {} }),
      meta: { label: 'x', icon: 'Package', category: 'control', launch: 'embedded' },
    })
    expect(() => registerConsoleViewDefinitions([def, def])).toThrow('testDup')
  })

  it('同期漏れ(アイコン・メッセージ仕様なし)を検出できる', () => {
    registerUiDefinitions(
      [
        defineUi({
          kind: 'testNoSpec',
          icon: 'Package',
          loader: async () => ({ default: {} }),
          editor: async () => ({ default: {} }),
        }),
      ],
      {}
    )
    expect(collectRegistrationProblems().join('\n')).toContain('UI testNoSpec: メッセージ仕様が未登録')
  })
})
