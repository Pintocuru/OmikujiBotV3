// src/i18n/editorMessages.test.ts
import { describe, expect, it } from 'vitest'
import { editorMessages } from '@/i18n/editor'
import { mergeMessages } from '@/i18n/mergeLocaleMessages'

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

const flattenLeaves = (value: unknown, prefix = ''): Array<[string, string]> => {
  if (!isPlainObject(value)) return []
  return Object.entries(value).flatMap(([key, child]) => {
    const path = prefix ? `${prefix}.${key}` : key
    return typeof child === 'string' ? [[path, child]] : flattenLeaves(child, path)
  })
}

// Barrel export と辞書の再集約ファイルは、同じ定義を再 export するため検査対象外
const modules = import.meta.glob(
  [
    './editor/ja/**/*.ts',
    '!./editor/ja/**/index.ts',
    '!./editor/ja/**/OmikujiDataMaps.ts',
    './ui/ja/**/*.ts',
    '!./ui/ja/index.ts',
    './manager/ja.ts',
    '!./**/*.test.ts',
  ],
  { eager: true }
) as Record<string, Record<string, unknown>>

const duplicateLeafPaths = () => {
  const owners = new Map<string, string[]>()
  for (const [file, mod] of Object.entries(modules)) {
    for (const value of Object.values(mod)) {
      for (const [key] of flattenLeaves(value)) {
        owners.set(key, [...(owners.get(key) ?? []), file])
      }
    }
  }
  return [...owners.entries()].filter(([, files]) => new Set(files).size > 1)
}

const identicalSiblingValues = () => {
  const warnings: string[] = []
  const visit = (value: unknown, file: string, prefix = ''): void => {
    if (!isPlainObject(value)) return
    const siblings = new Map<string, string[]>()
    for (const [key, child] of Object.entries(value)) {
      if (typeof child === 'string') siblings.set(child, [...(siblings.get(child) ?? []), key])
      else visit(child, file, prefix ? `${prefix}.${key}` : key)
    }
    for (const [text, keys] of siblings) {
      if (keys.length > 1) warnings.push(`${file}: ${prefix || '(root)'}: ${keys.join(', ')} = ${JSON.stringify(text)}`)
    }
  }
  for (const [file, mod] of Object.entries(modules)) {
    for (const value of Object.values(mod)) visit(value, file)
  }
  return warnings
}

describe('editor 系 i18n(editor・manager・ui)の ja/ 配下', () => {
  it('文言ファイルを読み込めている', () => {
    expect(Object.keys(modules).length).toBeGreaterThan(40)
  })

  it.each(Object.entries(modules))('%s の export はすべてメッセージオブジェクト', (_path, mod) => {
    for (const [name, value] of Object.entries(mod)) {
      expect(isPlainObject(value), `${name} がオブジェクトではありません`).toBe(true)
    }
  })

  it('モジュール間で同じ葉キーパスを定義していない', () => {
    const duplicates = duplicateLeafPaths()
    expect(duplicates, duplicates.map(([key, files]) => `${key}: ${files.join(', ')}`).join('\n')).toEqual([])
  })

  it('同一親の下に同じ値の兄弟キーがあれば警告する', () => {
    const warnings = identicalSiblingValues()
    if (warnings.length) console.warn('[i18n] 同値の兄弟キー候補:\n' + warnings.join('\n'))
    expect(warnings).toBeDefined()
  })

  it('対応ロケールは ja/en', () => {
    expect(Object.keys(editorMessages).sort()).toEqual(['en', 'ja'])
  })
})

const untranslatedAllowlist: Array<{ key: string; reason: string }> = [
  { key: 'mapText.scenarioStepKind.wordParty.label', reason: '固有名詞 WordParty は両言語で同一表記' },
  { key: 'appInfoEditor.settings.editor.theme.random', reason: '絵文字のみ（🎲）で言語によらない' },
  { key: 'characterService.voice.noteCode', reason: 'ja でも空文字（リンク前後の断片で、この位置は空）' },
  { key: 'characterService.voice.note2', reason: 'ja でも空文字（リンク前後の断片で、この位置は空）' },
  { key: 'characterService.voice.readIt', reason: 'ja でも空文字（リンク前後の断片で、この位置は空）' },
  { key: 'scenarioStep.inlinePh.descPre', reason: 'ja でも空文字（説明文の前置断片で、この位置は空）' },
  { key: 'navigation.groups.ui', reason: '略語 UI は両言語で同一表記' },
  {
    key: 'iconKeyChanger.mappingBeforeValue',
    reason: 'プレースホルダのみ（{character} / {iconKey}）で翻訳対象の文字がない',
  },
  { key: 'shell.issues.categoryCount', reason: 'プレースホルダのみ（{category}: {count}）で翻訳対象の文字がない' },
  { key: 'dialog.ok', reason: 'OK は両言語で同一表記' },
  { key: 'uiSettings.common.buildMismatch.types.ui', reason: 'UI: {key} は両言語で同一表記' },
]

describe('editor 系 i18n ja/en キー一致', () => {
  const jaLeaves = new Map(flattenLeaves(editorMessages.ja ?? {}))
  const enLeaves = new Map(flattenLeaves(editorMessages.en ?? {}))
  const allow = new Set(untranslatedAllowlist.map((a) => a.key))
  it('ja の全キーが en に存在し、en にだけあるキーがない', () => {
    const missing = [...jaLeaves.keys()].filter((k) => !enLeaves.has(k) && !allow.has(k))
    const extra = [...enLeaves.keys()].filter((k) => !jaLeaves.has(k))
    expect(missing, 'missing in en:\n' + missing.join('\n')).toEqual([])
    expect(extra, 'extra in en:\n' + extra.join('\n')).toEqual([])
  })
  it('未翻訳（欠落 or 値が ja と同一）は allowlist のみ', () => {
    const untranslated: string[] = []
    for (const [key, jaVal] of jaLeaves) {
      if (allow.has(key)) continue
      const enVal = enLeaves.get(key)
      if (enVal === undefined || enVal === jaVal) untranslated.push(key)
    }
    expect(untranslated, 'untranslated:\n' + untranslated.join('\n')).toEqual([])
  })
})

describe('mergeMessages', () => {
  it('深くマージし、入力を書き換えない', () => {
    const a = { x: { a: 1 } }
    const b = { x: { b: 2 }, y: 3 }
    expect(mergeMessages(a, undefined, b)).toEqual({ x: { a: 1, b: 2 }, y: 3 })
    expect(a).toEqual({ x: { a: 1 } })
    expect(b).toEqual({ x: { b: 2 }, y: 3 })
  })
})

// 本体と Product で同じキーパスを同値で定義すると、多言語追加時に同じ文言を
// 2 回翻訳することになるため禁止する。値違いの意図的な上書きは許可リストで許す。
const allowedProductOverrides: Record<string, string> = {
  // 例: 'uiSettings.example.label': 'Product だけ文言が異なるため',
}

const loadProductLeaves = async (): Promise<Map<string, string> | null> => {
  try {
    // Product は任意 (未取得の clone もある) ので、tsc が解決を試みないよう指定子を変数にする
    const specifier: string = '../../products/src/i18n/index'
    const { privateMessages } = await import(/* @vite-ignore */ specifier)
    const leaves = new Map<string, string>()
    for (const messages of privateMessages) {
      if (messages.ja) for (const [key, value] of flattenLeaves(messages.ja)) leaves.set(key, value)
    }
    return leaves
  } catch {
    return null
  }
}

describe('本体と Product の辞書衝突', () => {
  it('同一キーパスの同値定義がない', async () => {
    const productLeaves = await loadProductLeaves()
    if (!productLeaves) {
      console.warn('[i18n] Product submodule が取得できないため衝突検査をスキップしました')
      return
    }
    const mainLeaves = new Map(flattenLeaves(editorMessages.ja))
    const collisions = [...productLeaves.entries()]
      .filter(([key, value]) => mainLeaves.get(key) === value && !(key in allowedProductOverrides))
      .map(([key]) => key)
    expect(collisions, collisions.join('\n')).toEqual([])
  })
})
