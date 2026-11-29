// src/engine/VariablePlaceholder/VariableProcessor.test.ts
import { describe, expect, it } from 'vitest'
import { PlaceholderVariable } from '../types/VariablePlaceholder'
import { VariablePlaceholderProcessor } from './VariableProcessor'

const setup = () => {
  const variable = new PlaceholderVariable()
  const processor = new VariablePlaceholderProcessor(variable)
  return { variable, run: (code: string) => processor.run(code), get: (key: string) => variable.getEvaluator().get(key) }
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
