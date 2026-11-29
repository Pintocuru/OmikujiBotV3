// src/engine/VariablePlaceholder/ExpressionEngine.test.ts
import { describe, expect, it } from 'vitest'
import { ExpressionEngine, normalizeExpressionText, stripExpressionComments } from './ExpressionEngine'

describe('normalizeExpressionText', () => {
  it('式の外の不可視文字を取り除く', () => {
    expect(normalizeExpressionText('a = 1;\u200C')).toBe('a = 1;')
    expect(normalizeExpressionText('\uFEFFa\u200B = \u200D1\u2060')).toBe('a = 1')
  })

  it('NBSP と全角スペースを、半角スペースにする', () => {
    expect(normalizeExpressionText('a\u3000=\u00A01')).toBe('a = 1')
  })

  it('文字列の中は変更しない (絵文字のゼロ幅接合子など)', () => {
    const family = '👨\u200D👩\u200D👧'
    expect(normalizeExpressionText(`a = '${family}\u3000x'`)).toBe(`a = '${family}\u3000x'`)
    expect(normalizeExpressionText(`a = "q\\"\u200B"`)).toBe(`a = "q\\"\u200B"`)
  })
})

describe('ExpressionEngine.evaluateExpression', () => {
  it('末尾に不可視文字だけの文があっても、エラーにならない', () => {
    const engine = new ExpressionEngine()
    expect(() => engine.evaluateExpression("a = 1;b = 'x';\u200C")).not.toThrow()
    expect(Object.fromEntries(engine)).toMatchObject({ a: 1, b: 'x' })
  })

  it('全角スペースが混ざっていても評価できる', () => {
    const engine = new ExpressionEngine()
    engine.evaluateExpression('a\u3000=\u30001 + 2')
    expect(Object.fromEntries(engine)).toMatchObject({ a: 3 })
  })
})

describe('stripExpressionComments', () => {
  it('行コメントを、行末まで取り除く (改行は残す)', () => {
    expect(stripExpressionComments('a = 1 // メモ\nb = 2')).toBe('a = 1 \nb = 2')
    expect(stripExpressionComments('a = 1 // メモ\r\nb = 2')).toBe('a = 1 \r\nb = 2')
  })

  it('ブロックコメントを取り除く (複数行も)', () => {
    expect(stripExpressionComments('a = 1; /* メモ */ b = 2')).toBe('a = 1;  b = 2')
    expect(stripExpressionComments('a = 1; /* x\ny */ b = 2')).toBe('a = 1;  b = 2')
  })

  it('割り算の / は、コメントにしない', () => {
    expect(stripExpressionComments('a = 10 / 2 // 半分')).toBe('a = 10 / 2 ')
    expect(stripExpressionComments('a = 10 / 2 / 5')).toBe('a = 10 / 2 / 5')
  })

  it("文字列の中の // は壊さない ('...' と \"...\")", () => {
    expect(stripExpressionComments("url = 'https://example.com/a?b=1'")).toBe("url = 'https://example.com/a?b=1'")
    expect(stripExpressionComments('url = "https://example.com"')).toBe('url = "https://example.com"')
  })

  it('文字列の中の /* */ も壊さない', () => {
    expect(stripExpressionComments("a = 'x/*y*/z'")).toBe("a = 'x/*y*/z'")
  })

  it('文字列のあとのコメントは、取り除く', () => {
    expect(stripExpressionComments("url = 'https://example.com' // 本体のURL")).toBe("url = 'https://example.com' ")
    expect(stripExpressionComments("a = 'x' /* メモ */ ; b = 'y'")).toBe("a = 'x'  ; b = 'y'")
  })

  it('エスケープされた引用符では、文字列が終わらない', () => {
    expect(stripExpressionComments("a = 'it\\'s // まだ文字列' // コメント")).toBe("a = 'it\\'s // まだ文字列' ")
    expect(stripExpressionComments('a = "q\\"// まだ文字列" // コメント')).toBe('a = "q\\"// まだ文字列" ')
  })

  it("別の種類の引用符は、文字列の中ではただの文字 (\"don't\")", () => {
    expect(stripExpressionComments('a = "don\'t // 文字列" // コメント')).toBe('a = "don\'t // 文字列" ')
  })

  it("コメントの中の引用符は、文字列の始まりにならない (// don't)", () => {
    expect(stripExpressionComments("a = 1 // don't\nb = 'x/*y*/' /* z */")).toBe("a = 1 \nb = 'x/*y*/' ")
  })

  it('閉じていないブロックコメントは、そのまま残す', () => {
    expect(stripExpressionComments('a = 1 /* 閉じ忘れ')).toBe('a = 1 /* 閉じ忘れ')
  })

  it('コメントがなければ、変えない', () => {
    expect(stripExpressionComments('a = score >= 10 ? 1 : 0')).toBe('a = score >= 10 ? 1 : 0')
  })
})
