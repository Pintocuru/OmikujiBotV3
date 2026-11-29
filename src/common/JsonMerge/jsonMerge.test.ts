// src/common/JsonMerge/jsonMerge.test.ts
import { describe, expect, it } from 'vitest'
import { OmikujiDataSchema, JsonMergeSchema, type OmikujiDataType } from '@/types/OmikujiData'
import { processMerge, createEmptyReport, JsonMergeCycleError, type SourceLoader } from './pipeline'
import { listSourceCandidates, resolveSource, searchScopesOf } from './resolveSource'

// 最小のおみくじデータ (スキーマの既定値で埋める)
const makeData = (patch: Record<string, unknown> = {}): OmikujiDataType =>
  OmikujiDataSchema.parse({ meta: {}, ...patch })

const messageScenario = (key: string, characterKey: string, iconKey: string) => ({
  id: key,
  key,
  steps: { step1: { kind: 'message', id: 'step1', characterKey, iconKey } },
})

describe('JsonMergeSchema (旧形式の読み替え)', () => {
  it('旧 remaps を characterMap / iconRemaps に読み替える', () => {
    const [item] = JsonMergeSchema.parse([
      {
        id: 'a',
        sourceFile: 'x.json',
        remaps: [
          { fromCharacterKey: 'omiken', toCharacterKey: 'honda', fromIconKey: 'smile', toIconKey: 'happy' },
          { fromCharacterKey: 'omiken', toCharacterKey: 'ignored', fromIconKey: '', toIconKey: 'x' }, // 同じ元は先勝ち / 片方だけは無効
          { fromCharacterKey: '', toCharacterKey: 'y', fromIconKey: 'cry', toIconKey: 'sad' },
        ],
      },
    ])
    expect(item.characterMap).toEqual({ omiken: 'honda' })
    expect(item.iconRemaps).toEqual([
      { fromKey: 'smile', toKey: 'happy' },
      { fromKey: 'cry', toKey: 'sad' },
    ])
    expect('remaps' in item).toBe(false)
  })

  it('新形式はそのまま通り、空でも既定値が入る', () => {
    const [item] = JsonMergeSchema.parse([
      { characterMap: { omiken2: 'z' }, iconRemaps: [{ fromKey: 'a', toKey: 'b' }] },
      {},
    ])
    expect(item.characterMap).toEqual({ omiken2: 'z' })
    const [, empty] = JsonMergeSchema.parse([{}, {}])
    expect(empty.characterMap).toEqual({})
    expect(empty.iconRemaps).toEqual([])
  })
})

describe('processMerge', () => {
  const source = makeData({
    events: { comments: [{ id: 'c1', key: 'cmt', order: 1, mikujiKey: 'box' }] },
    assets: {
      mikuji: { box: { id: 'm', key: 'box', order: 2 } },
      scenarios: { sc: messageScenario('sc', 'omiken', 'smile') },
      characters: { fromSource: { id: 'ch', key: 'fromSource' } },
    },
  })
  const loader: SourceLoader = async (name) => {
    if (name === 'janken.json') return structuredClone(source)
    throw new Error(`JSON not found for template: ${name}`)
  }

  const main = () =>
    makeData({
      events: { comments: [{ id: 'c2', key: 'main', order: 1 }] },
      assets: {
        scenarios: { sc: messageScenario('sc', 'honda', 'normal') },
        characters: { honda: { id: 'h', key: 'honda' } },
      },
      jsonMerge: [
        {
          id: 'j1',
          sourceFile: 'janken.json',
          keySuffix: 'janken',
          characterMap: { omiken: 'honda' },
          iconRemaps: [{ fromKey: 'smile', toKey: 'happy' }],
        },
      ],
    })

  it('接尾辞・リマップ・order のずらし・本体の優先を、従来どおり適用する', async () => {
    const report = createEmptyReport()
    const merged = await processMerge(main(), loader, report)

    // events は連結 (ソース → 本体)。ソースのキーには接尾辞 (先頭大文字) が付き、mikujiKey も揃う
    expect(merged.events.comments.map((e) => e.key)).toEqual(['cmtJanken', 'main'])
    expect(merged.events.comments[0].mikujiKey).toBe('boxJanken')
    // order: ソースは +100、本体は最後に +100 (index 分)
    expect(merged.events.comments.map((e) => e.order)).toEqual([101, 101])
    // mikuji のキーにも接尾辞
    expect(Object.keys(merged.assets.mikuji)).toEqual(['boxJanken'])
    // 同じキーの assets は後勝ち (本体の scenario)
    const step = merged.assets.scenarios.sc.steps.step1
    expect(step.kind === 'message' && step.characterKey).toBe('honda')
    // characters は本体のものに統一
    expect(Object.keys(merged.assets.characters)).toEqual(['honda'])
    // マージ後は jsonMerge を持たない
    expect(merged.jsonMerge).toEqual([])

    expect(report.items).toHaveLength(1)
    expect(report.items[0]).toMatchObject({ eventCount: 1, remapHits: { characters: 1, icons: 1 } })
    expect(report.diagnosis.overwrittenAssets).toEqual(['scenarios/sc'])
    expect(report.diagnosis.duplicateEventKeys).toEqual([])
  })

  it('リマップは元キャラに関係なく、アイコンを全キャラに適用する (従来仕様)', async () => {
    const data = makeData({
      jsonMerge: [{ sourceFile: 'other.json', iconRemaps: [{ fromKey: 'smile', toKey: 'happy' }] }],
    })
    const merged = await processMerge(data, async () =>
      makeData({ assets: { scenarios: { sc: messageScenario('sc', 'someone-else', 'smile') } } })
    )
    const step = merged.assets.scenarios.sc.steps.step1
    expect(step.kind === 'message' && [step.characterKey, step.iconKey]).toEqual(['someone-else', 'happy'])
  })

  it('旧形式の生の JSON でも、ビルドと同じ結果になる', async () => {
    const legacy = main()
    ;(legacy as unknown as { jsonMerge: unknown }).jsonMerge = [
      {
        id: 'j1',
        sourceFile: 'janken.json',
        keySuffix: 'janken',
        remaps: [{ fromCharacterKey: 'omiken', toCharacterKey: 'honda', fromIconKey: 'smile', toIconKey: 'happy' }],
      },
    ]
    const merged = await processMerge(legacy, loader)
    expect(merged.events.comments.map((e) => e.key)).toEqual(['cmtJanken', 'main'])
  })

  it('ビルドは失敗を例外にし、プレビューは失敗を記録して続ける', async () => {
    const data = makeData({ jsonMerge: [{ sourceFile: 'missing.json' }] })
    await expect(processMerge(data, loader)).rejects.toThrow('JSON not found')

    const report = createEmptyReport()
    await processMerge(data, loader, report)
    expect(report.items[0].error).toContain('JSON not found')
  })

  it('events のキー重複を診断する', async () => {
    const data = makeData({
      events: { comments: [{ id: 'c2', key: 'cmt', order: 1 }] },
      jsonMerge: [{ sourceFile: 'janken.json' }], // 接尾辞なし → 同じキーが並ぶ
    })
    const report = createEmptyReport()
    await processMerge(data, loader, report)
    expect(report.diagnosis.duplicateEventKeys).toEqual(['comments/cmt'])
  })
})

describe('resolveSource (Product → 本家 の探索)', () => {
  const files = {
    product: ['HondaJanken.json', 'common/shared.json'],
    data: ['Omikuji.json', 'HondaJanken.json', 'GouseiSuika.json', 'other/shared.json'],
  }

  it('Product のメインは Product → 本家 の順に探す', () => {
    expect(searchScopesOf('product')).toEqual(['product', 'data'])
    expect(resolveSource('GouseiSuika.json', ['product', 'data'], files)).toEqual({
      scope: 'data',
      name: 'GouseiSuika.json',
    })
    // 同名は Product が優先
    expect(resolveSource('HondaJanken.json', ['product', 'data'], files)?.scope).toBe('product')
    // パスが違っても、ファイル名で再帰探索する (ビルドと同じ)
    expect(resolveSource('x/shared.json', ['product', 'data'], files)).toEqual({
      scope: 'product',
      name: 'common/shared.json',
    })
  })

  it('本家のメインは本家だけを探す', () => {
    expect(resolveSource('HondaJanken.json', searchScopesOf('data'), files)?.scope).toBe('data')
    expect(resolveSource('nothing.json', searchScopesOf('data'), files)).toBeNull()
  })

  it('選択肢から、メイン自身と、同名で隠れる本家ファイルを除く', () => {
    const candidates = listSourceCandidates(['product', 'data'], files, { scope: 'product', name: 'HondaJanken.json' })
    // 除かれるもの:
    //  - Product の HondaJanken.json (メイン自身)
    //  - 本家の HondaJanken.json / other/shared.json (ビルドでは同名の Product 側が先に見つかり、本家のものは選ばれない)
    expect(candidates).toEqual([
      { scope: 'product', name: 'common/shared.json' },
      { scope: 'data', name: 'Omikuji.json' },
      { scope: 'data', name: 'GouseiSuika.json' },
    ])
  })
})

describe('processMerge: 循環参照', () => {
  /** ファイル名 → そのファイルが参照するマージ元 (keySuffix つきでもよい) */
  const graph = (files: Record<string, (string | { sourceFile: string; keySuffix: string })[]>) => {
    const refs = (name: string) =>
      (files[name] ?? []).map((ref) => (typeof ref === 'string' ? { sourceFile: ref } : ref))
    const loaded: string[] = []
    const loader: SourceLoader = async (name) => {
      if (!(name in files)) throw new Error(`JSON not found for template: ${name}`)
      loaded.push(name)
      return makeData({
        events: { comments: [{ id: `c-${name}`, key: `cmt${name.replace(/\W/g, '')}`, order: 1 }] },
        jsonMerge: refs(name),
      })
    }
    return { loader, loaded, main: (...sourceFiles: string[]) => makeData({ jsonMerge: sourceFiles.map((sourceFile) => ({ sourceFile })) }) }
  }

  it('A → B → A: 参照の経路つきのエラーにする', async () => {
    const { loader, main } = graph({ 'a.json': ['b.json'], 'b.json': ['a.json'] })
    await expect(processMerge(main('b.json'), loader)).rejects.toThrow(
      'Circular jsonMerge reference: b.json -> a.json -> b.json'
    )
  })

  it('A → B → C → B: 途中から始まる循環も検出する', async () => {
    const { loader, main } = graph({ 'b.json': ['c.json'], 'c.json': ['b.json'] })
    await expect(processMerge(main('b.json'), loader)).rejects.toThrow('b.json -> c.json -> b.json')
  })

  it('自分自身を参照するファイルも検出する', async () => {
    const { loader, main } = graph({ 'self.json': ['self.json'] })
    await expect(processMerge(main('self.json'), loader)).rejects.toThrow('self.json -> self.json')
  })

  it('エラーは JsonMergeCycleError で、経路を chain に持つ', async () => {
    const { loader, main } = graph({ 'b.json': ['c.json'], 'c.json': ['b.json'] })
    const error = await processMerge(main('b.json'), loader).catch((e: unknown) => e)
    expect(error).toBeInstanceOf(JsonMergeCycleError)
    expect((error as JsonMergeCycleError).chain).toEqual(['b.json', 'c.json', 'b.json'])
  })

  it('書き方が違っても identify が同じ値を返せば、同じファイルとして検出する', async () => {
    // 'b.json' と 'sub/b.json' は同じファイル (ファイル名だけの指定でも、ビルドは同じファイルを選ぶ)
    const { loader, main } = graph({ 'b.json': ['sub/b.json'], 'sub/b.json': ['b.json'] })
    loader.identify = (name) => name.split('/').pop()!
    await expect(processMerge(main('b.json'), loader)).rejects.toThrow('b.json -> sub/b.json')
  })

  it('循環を検出したら、それ以上は読み込まない (無限に続かない)', async () => {
    const { loader, loaded, main } = graph({ 'b.json': ['c.json'], 'c.json': ['b.json'] })
    await processMerge(main('b.json'), loader).catch(() => {})
    expect(loaded).toEqual(['b.json', 'c.json'])
  })

  it('プレビュー: 例外にせず、失敗したマージ元として記録する', async () => {
    const { loader, main } = graph({ 'b.json': ['c.json'], 'c.json': ['b.json'], 'ok.json': [] })
    const report = createEmptyReport()
    await processMerge(main('b.json', 'ok.json'), loader, report)
    expect(report.items[0].error).toContain('Circular jsonMerge reference: b.json -> c.json -> b.json')
    expect(report.items[1].error).toBeUndefined() // 循環していない他のマージ元は、そのまま処理する
  })

  it('同じファイルを別の枝から再利用する (ダイヤモンド) のは、循環ではない', async () => {
    // main → b, c / b → d / c → d
    const { loader, main } = graph({ 'b.json': ['d.json'], 'c.json': ['d.json'], 'd.json': [] })
    const report = createEmptyReport()
    await expect(processMerge(main('b.json', 'c.json'), loader, report)).resolves.toBeDefined()
    expect(report.items.map((item) => item.error)).toEqual([undefined, undefined])
  })

  it('同じ親が同じファイルを、接尾辞を変えて2回取り込むのも、循環ではない', async () => {
    const { loader } = graph({ 'd.json': [] })
    const data = makeData({
      jsonMerge: [
        { sourceFile: 'd.json', keySuffix: 'one' },
        { sourceFile: 'd.json', keySuffix: 'two' },
      ],
    })
    const merged = await processMerge(data, loader)
    expect(merged.events.comments.map((e) => e.key)).toEqual(['cmtdjsonOne', 'cmtdjsonTwo'])
  })

  it('循環していない多段の参照 (A → B → C) は、これまでどおり取り込める', async () => {
    const { loader, main } = graph({ 'b.json': ['c.json'], 'c.json': [] })
    const merged = await processMerge(main('b.json'), loader)
    expect(merged.events.comments.map((e) => e.key).sort()).toEqual(['cmtbjson', 'cmtcjson'])
  })
})
