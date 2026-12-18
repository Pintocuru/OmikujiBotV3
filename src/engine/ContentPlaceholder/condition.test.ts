// src/engine/ContentPlaceholder/condition.test.ts
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ContentPlaceholder } from './processor'
import { ExpressionEngine, checkConditionSyntax } from '@/engine/VariablePlaceholder/ExpressionEngine'
import { WeightValuesArraySchema, type PlaceholderType } from '@/types/OmikujiData'

const ph = (key: string, values: unknown[]) => ({ id: key, key, values }) as unknown as PlaceholderType

const create = (values: unknown[], options?: { ignoreConditions?: boolean }) =>
  new ContentPlaceholder({ t: ph('Title', values) }, options)

describe('値の condition (条件付きプレースホルダー)', () => {
  afterEach(() => vi.restoreAllMocks())

  const titles = [
    { weight: 1, content: '願事', condition: 'index == 1' },
    { weight: 1, content: '待人', condition: 'index == 2' },
    { weight: 1, content: '失物', condition: 'index == 3' },
  ]

  it('条件に合う値だけを候補にする', () => {
    const cp = create(titles)
    cp.updateVariables({ index: 2 })
    for (let i = 0; i < 20; i++) expect(cp.processText('<<Title>>')).toBe('待人')
  })

  it('and / or で複数の変数を条件にできる', () => {
    const cp = create([
      { content: 'A', condition: 'omikujiIndex == 1 and index == 1' },
      { content: 'B', condition: 'omikujiIndex == 2 or index == 1' },
    ])
    cp.updateVariables({ omikujiIndex: 1, index: 1 })
    const results = new Set(Array.from({ length: 50 }, () => cp.processText('<<Title>>')))
    expect(results).toEqual(new Set(['A', 'B']))
    cp.updateVariables({ omikujiIndex: 3, index: 1 })
    expect(cp.processText('<<Title>>')).toBe('B')
  })

  it('合う値が1つも無く、条件なしの値も無ければ、未解決のまま残す(後続の置換は続く)', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const cp = new ContentPlaceholder({ t: ph('Title', titles), o: ph('Other', ['ok']) })
    cp.updateVariables({ index: 9 })
    expect(cp.processText('<<Title>>/<<Other>>')).toBe('<<Title>>/ok')
  })

  it('合う値が無いときは、条件なしの値だけで抽選する', () => {
    const cp = create([...titles, 'フォールバック'])
    cp.updateVariables({ index: 9 })
    expect(cp.processText('<<Title>>')).toBe('フォールバック')
  })

  it('合う値があるときは、条件なしの値を混ぜない', () => {
    const cp = create([...titles, 'フォールバック'])
    cp.updateVariables({ index: 1 })
    for (let i = 0; i < 20; i++) expect(cp.processText('<<Title>>')).toBe('願事')
  })

  it('条件のない値だけなら、これまでどおり(変数も評価しない)', () => {
    const cp = create(['a', { weight: 3, content: 'b' }])
    const results = new Set(Array.from({ length: 80 }, () => cp.processText('<<Title>>')))
    expect(results).toEqual(new Set(['a', 'b']))
  })

  it('重みは、合った値の中で効く', () => {
    const cp = create([
      { weight: 0, content: '出ない', condition: 'index == 1' },
      { weight: 5, content: '出る', condition: 'index == 1' },
    ])
    cp.updateVariables({ index: 1 })
    for (let i = 0; i < 20; i++) expect(cp.processText('<<Title>>')).toBe('出る')
  })

  it('式にエラーがある値は、合わないものとして扱う', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    const cp = create([
      { content: '壊れた', condition: 'index ===' },
      { content: '正常', condition: 'index == 1' },
    ])
    cp.updateVariables({ index: 1 })
    expect(cp.processText('<<Title>>')).toBe('正常')
  })

  it('未定義の変数は 0 として評価する', () => {
    const cp = create([{ content: 'ゼロ', condition: 'index == 0' }])
    expect(cp.processText('<<Title>>')).toBe('ゼロ')
  })

  it('ignoreConditions のときは、条件を無視してすべての値から抽選する', () => {
    const cp = create(titles, { ignoreConditions: true })
    const results = new Set(Array.from({ length: 100 }, () => cp.processText('<<Title>>')))
    expect(results).toEqual(new Set(['願事', '待人', '失物']))
  })

  it('<<ID_[[変数]]>> や、入れ子のプレースホルダーとも組み合わせられる', () => {
    const cp = new ContentPlaceholder({
      t: ph('Title', titles),
      w: ph('Wrap', ['【<<Title>>】']),
    })
    cp.updateVariables({ index: 3 })
    expect(cp.processText('<<Wrap>>')).toBe('【失物】')
  })
})

describe('ExpressionEngine の条件評価', () => {
  it('evaluateCondition は変数を更新しない', () => {
    const engine = new ExpressionEngine()
    engine.set('a', 1)
    expect(engine.evaluateCondition('a = 5')).toBe(true)
    expect(engine.get('a')).toBe(1)
  })

  it('空の式は true、数値は 0 以外が true', () => {
    const engine = new ExpressionEngine()
    expect(engine.evaluateCondition('  ')).toBe(true)
    expect(engine.evaluateCondition('0')).toBe(false)
    expect(engine.evaluateCondition('2')).toBe(true)
  })

  it('checkConditionSyntax は構文エラーだけを見つける', () => {
    expect(checkConditionSyntax('index == 1 and x >= 2')).toBeNull()
    expect(checkConditionSyntax('')).toBeNull()
    expect(checkConditionSyntax('index === 1')).not.toBeNull()
    expect(checkConditionSyntax('a && b')).not.toBeNull()
  })
})

describe('WeightValuesArraySchema と condition', () => {
  it('条件の無い値は、これまでどおり畳まれる(後方互換)', () => {
    expect(WeightValuesArraySchema.parse(['a', { weight: 1, content: 'b' }, { weight: 3, content: 'c' }])).toEqual([
      'a',
      'b',
      { weight: 3, content: 'c' },
    ])
  })

  it('条件のある値は、weight が 1 でもオブジェクトのまま残る', () => {
    expect(WeightValuesArraySchema.parse([{ weight: 1, content: 'a', condition: 'index == 1' }])).toEqual([
      { weight: 1, content: 'a', condition: 'index == 1' },
    ])
  })

  it('空の条件は取り除かれる', () => {
    expect(WeightValuesArraySchema.parse([{ weight: 1, content: 'a', condition: '  ' }])).toEqual(['a'])
  })
})
