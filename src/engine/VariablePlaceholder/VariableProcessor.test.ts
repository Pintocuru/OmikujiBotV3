// src/engine/VariablePlaceholder/VariableProcessor.test.ts
import { describe, expect, it } from 'vitest'
import { PlaceholderVariable } from '../types/VariablePlaceholder'
import { VariablePlaceholderProcessor } from './VariableProcessor'

const setup = () => {
  const variable = new PlaceholderVariable()
  const processor = new VariablePlaceholderProcessor(variable)
  return {
    variable,
    run: (code: string) => processor.run(code),
    get: (key: string) => variable.getEvaluator().get(key),
  }
}

describe('VariablePlaceholderProcessor: コメント', () => {
  it('文字列の中の // を壊さない (URL)', () => {
    const { run, get } = setup()
    run("url = 'https://example.com/a?b=1'")
    expect(get('url')).toBe('https://example.com/a?b=1')
  })

  it('文字列のあとの行コメントは、取り除く', () => {
    const { run, get } = setup()
    run("url = 'https://example.com'; // 本体の URL\nscore = 5")
    expect(get('url')).toBe('https://example.com')
    expect(get('score')).toBe(5)
  })

  it('文字列の中の /* */ を壊さない', () => {
    const { run, get } = setup()
    run("a = 'x/*y*/z'")
    expect(get('a')).toBe('x/*y*/z')
  })

  it('これまでのコメント記法 (行コメント・ブロックコメント) と、式の評価は変わらない', () => {
    const { run, get } = setup()
    run('a = 1 + 2 // 足し算')
    run('/* 説明 */ b = a * 10')
    run('/* 複数行の\n説明 */ c = b >= 30 ? 1 : 0; d = 10 / 4')
    expect(get('a')).toBe(3)
    expect(get('b')).toBe(30)
    expect(get('c')).toBe(1)
    expect(get('d')).toBe(2.5)
  })

  it('コメントだけの式は、何もしない', () => {
    const { run, variable } = setup()
    run('// メモだけ')
    run('/* メモだけ */')
    expect(variable.getEvaluator().size).toBe(0)
  })
})

describe('VariablePlaceholderProcessor: 改行での区切り (; の書き忘れ)', () => {
  it('; がなくても、代入で始まる行は別の式として評価する', () => {
    const { run, get } = setup()
    run('a = 1\nb = a + 1\nc += 5')
    expect(get('a')).toBe(1)
    expect(get('b')).toBe(2)
    expect(get('c')).toBe(5)
  })

  it('CRLF でも評価できる', () => {
    const { run, get } = setup()
    run('a = 1\r\nb = a + 1\r\n')
    expect(get('b')).toBe(2)
  })

  it('コメントや空行をはさんでも評価できる', () => {
    const { run, get } = setup()
    run("url = 'https://example.com' // 本体の URL\n\n/* 点数 */\nscore = 5 // 初期値\n")
    expect(get('url')).toBe('https://example.com')
    expect(get('score')).toBe(5)
  })

  it('複数行にまたがる式 (? : の改行、演算子での継ぎ足し) は、これまでどおり評価できる', () => {
    const { run, get } = setup()
    run('x = 10;\nresult = x >= 10\n  ? 1\n  : 0') // 1 行目は ; ありなので、旧実装でも評価できる
    run('total = 1 +\n  2\n  + 3')
    expect(get('result')).toBe(1)
    expect(get('total')).toBe(6)
  })

  it('; を書いたものも、これまでどおり評価できる', () => {
    const { run, get } = setup()
    run('a = 1;\nb = 2;')
    expect([get('a'), get('b')]).toEqual([1, 2])
  })
})
