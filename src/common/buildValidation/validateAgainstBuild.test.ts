// src/common/buildValidation/validateAgainstBuild.test.ts
import { afterEach, describe, expect, it } from 'vitest'
import i18n from '@/i18n/editorI18n'
import {
  findUnsupported,
  findUnsupportedEntries,
  formatBuildMismatchMessage,
  formatUnsupportedBrief,
  repairUnsupportedLayout,
  type BuildMismatchTranslate,
  type UnsupportedKey,
} from './validateAgainstBuild'
import { describeUnsupportedForDeveloper } from './describeMismatch'
import { registerLayout, registerPostOnlyUis } from '@/ui/uiRegistry'
import { locales, type OmikujiDataType } from '@/types/OmikujiData'

const originalLocale = i18n.global.locale.value
const translate: BuildMismatchTranslate = (key, values) => String(i18n.global.t(key, values ?? {}))

afterEach(() => {
  i18n.global.locale.value = originalLocale
})

describe('formatBuildMismatchMessage', () => {
  it('ja の文言', () => {
    i18n.global.locale.value = 'ja'

    expect(formatBuildMismatchMessage([{ type: 'ui', key: 'missingUi' }], translate)).toBe(
      'このデータは、このビルドで未対応の機能(UI: missingUi)を含んでいます。対応するビルドで開いてください'
    )
  })

  // 翻訳が無いと、キーの文字列がそのまま出る。対応言語すべてで、翻訳が揃っていることを確かめる
  it.each(locales.map((l) => l.value))('%s: 翻訳キーが揃っている', (locale) => {
    i18n.global.locale.value = locale

    const message = formatBuildMismatchMessage(
      [
        { type: 'ui', key: 'k1' },
        { type: 'layout', key: 'k2' },
        { type: 'gameScript', key: 'k3' },
      ],
      translate
    )

    expect(message).not.toContain('buildMismatch')
    for (const key of ['k1', 'k2', 'k3']) expect(message).toContain(key)
  })
})

const withOrigins: UnsupportedKey = {
  type: 'ui',
  key: 'commentBubble',
  origins: [
    { from: 'messageStep', scenarioId: 'sc1', scenarioName: 'いい子', stepId: 'st1' },
    { from: 'messageStep', scenarioId: 'sc2', scenarioName: '悪い子', stepId: 'st2' },
    { from: 'messageStep', scenarioId: 'sc3', scenarioName: 'ふつう', stepId: 'st3' },
  ],
}

describe('formatBuildMismatchMessage(出所つき)', () => {
  it('ja: どのシナリオが要求したかを添え、多いときは「他N件」にまとめる', () => {
    i18n.global.locale.value = 'ja'

    expect(formatBuildMismatchMessage([withOrigins], translate)).toBe(
      'このデータは、このビルドで未対応の機能(UI: commentBubble(シナリオ「いい子」のメッセージ、シナリオ「悪い子」のメッセージ、他1件))を含んでいます。対応するビルドで開いてください'
    )
  })

  it('翻訳なしでも(例外メッセージ)、同じ内容が日本語で出る', () => {
    expect(formatBuildMismatchMessage([withOrigins])).toContain('UI: commentBubble(シナリオ「いい子」のメッセージ、')
  })

  it.each(locales.map((l) => l.value))('%s: 出所の翻訳キーが揃っている', (locale) => {
    i18n.global.locale.value = locale
    const message = formatBuildMismatchMessage(
      [
        withOrigins,
        { type: 'ui', key: 'k1', origins: [{ from: 'settings' }] },
        { type: 'layout', key: 'k2', origins: [{ from: 'layout' }] },
        { type: 'gameScript', key: 'k3', origins: [{ from: 'gameScriptStep', scenarioName: 'S' }] },
      ],
      translate
    )
    expect(message).not.toContain('buildMismatch')
    for (const key of ['commentBubble', 'k1', 'k2', 'k3']) expect(message).toContain(key)
  })

  it('シナリオ名が無ければ id を出す', () => {
    const item: UnsupportedKey = {
      type: 'ui',
      key: 'x',
      origins: [{ from: 'messageStep', scenarioId: 'onlyId' }],
    }
    expect(formatBuildMismatchMessage([item])).toContain('シナリオ「onlyId」のメッセージ')
  })
})

describe('formatUnsupportedBrief(右上バッジ用)', () => {
  it('出所があれば、最初の出所と残りの件数を添える', () => {
    expect(formatUnsupportedBrief(withOrigins)).toBe('ui: commentBubble ← message「いい子」 +2')
  })

  it('出所が無ければ「種別: キー」のまま', () => {
    expect(formatUnsupportedBrief({ type: 'gameScript', key: 'K' })).toBe('gameScript: K')
  })
})

describe('findUnsupportedEntries', () => {
  it('未登録のキーを、出所を保ったまま返す。findUnsupported は出所を持たない', () => {
    const origins = [{ from: 'settings' }] as const
    expect(findUnsupportedEntries([{ type: 'ui', key: '__missingUi', origins: [...origins] }])).toEqual([
      { type: 'ui', key: '__missingUi', origins: [...origins] },
    ])
    expect(findUnsupported({ ui: ['__missingUi'], layouts: [], gameScripts: [] })).toEqual([
      { type: 'ui', key: '__missingUi' },
    ])
  })
})

describe('postOnlyUis(表示せず投稿だけに使う UI)', () => {
  registerPostOnlyUis(['postOnlyTestUi'])

  it('message step 由来の要求は不一致にしない', () => {
    expect(
      findUnsupportedEntries([
        { type: 'ui', key: 'postOnlyTestUi', origins: [{ from: 'messageStep', scenarioId: 's', stepId: 't' }] },
      ])
    ).toEqual([])
  })

  it('ui.settings 由来の要求は、表示しない UI の設定として弾く', () => {
    expect(findUnsupportedEntries([{ type: 'ui', key: 'postOnlyTestUi', origins: [{ from: 'settings' }] }])).toEqual([
      { type: 'ui', key: 'postOnlyTestUi', origins: [{ from: 'settings' }] },
    ])
    expect(
      findUnsupportedEntries([
        {
          type: 'ui',
          key: 'postOnlyTestUi',
          origins: [{ from: 'settings' }, { from: 'messageStep', scenarioId: 's', stepId: 't' }],
        },
      ])
    ).toHaveLength(1)
  })

  it('出所を持たない集約(Manager の一覧)では宣言を優先して通す', () => {
    expect(findUnsupported({ ui: ['postOnlyTestUi'], layouts: [], gameScripts: [] })).toEqual([])
  })
})

describe('describeUnsupportedForDeveloper(開発者向けの対処つき説明)', () => {
  it('message step が要求した UI は、出所と「データ側 / パッケージ側」の対処を示す', () => {
    const [text] = describeUnsupportedForDeveloper([withOrigins])
    expect(text).toContain('ui "commentBubble" はこのビルドで未登録')
    expect(text).toContain('シナリオ「いい子」(id: sc1)の message step(step id: st1)')
    expect(text).toContain('対処A: データ側')
    expect(text).toContain('対処B: パッケージ側')
    expect(text).toContain('対処C: 表示せず')
    expect(text).toContain('manifest.postOnlyUis に "commentBubble"')
    expect(text).toContain('componentSets だけに書いても直らない')
  })

  it('gameScript は manifest.games、レイアウトは manifest.layouts への追加を案内する', () => {
    const [script, layout] = describeUnsupportedForDeveloper([
      {
        type: 'gameScript',
        key: 'UserTagRegister',
        origins: [{ from: 'gameScriptStep', scenarioName: 'S', stepId: 'a' }],
      },
      { type: 'layout', key: 'santaHands', origins: [{ from: 'layout' }] },
    ])
    expect(script).toContain('manifest.games に "UserTagRegister"')
    expect(layout).toContain('manifest.layouts に "santaHands"')
  })

  it('出所が6件以上なら、5件まで並べて残りは件数にする', () => {
    const origins = Array.from({ length: 7 }, (_, i) => ({
      from: 'messageStep' as const,
      scenarioId: `s${i}`,
      stepId: `t${i}`,
    }))
    const [text] = describeUnsupportedForDeveloper([{ type: 'ui', key: 'x', origins }])
    expect(text).toContain('他 2 件')
    expect(text).not.toContain('(id: s5)')
  })

  it('出所が無い経路でも、出所が不明であることを示す', () => {
    const [text] = describeUnsupportedForDeveloper([{ type: 'ui', key: 'x' }])
    expect(text).toContain('出所: 不明')
  })
})

describe('repairUnsupportedLayout', () => {
  it('未登録レイアウトを既定レイアウトへ寄せる', () => {
    registerLayout({
      commentBubble: { category: 'main', loader: async () => ({ default: {} as never }) },
    })
    const data = { ui: { layout: 'removedLayout' } } as unknown as OmikujiDataType

    expect(repairUnsupportedLayout(data)).toEqual({ from: 'removedLayout', to: 'commentBubble' })
    expect(data.ui.layout).toBe('commentBubble')
    expect(repairUnsupportedLayout(data)).toBeUndefined()
  })
})
