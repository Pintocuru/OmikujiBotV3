// src/games/shared/variableStep.test.ts
import { describe, expect, it } from 'vitest'
import { evaluateGameVariables } from './testUtils'
import type { GameOutputVariable } from '@/games/types'
import { buildVariableStep, toStringLiteral } from './variableStep'

const NUM: GameOutputVariable = { name: 'g_points', perUser: true }
const STR: GameOutputVariable = { name: 'g_symbol', perUser: true, valueType: 'string' }
const STR_ALL: GameOutputVariable = { name: 'g_text', perUser: false, valueType: 'string' }

// 実際の評価エンジンで往復させ、値が壊れないことを確認する
const evaluate = (message: string): Map<string, string | number> =>
  new Map(Object.entries(evaluateGameVariables([{ kind: 'variable', message }])))

describe('buildVariableStep', () => {
  it('数値は従来どおり(丸め・上限・ユーザー別の名前)', () => {
    const step = buildVariableStep([{ variable: NUM, value: 1.005 * 100 }], 'u1')
    expect(step.message).toBe('g_points_u1 = 100.5')
    expect(buildVariableStep([{ variable: NUM, value: 1e12 }], 'u1').message).toBe('g_points_u1 = 999999999')
  })

  it('数値と文字列を同時に書ける', () => {
    const step = buildVariableStep(
      [
        { variable: NUM, value: 5 },
        { variable: STR, value: '#3' },
      ],
      'u1'
    )
    const engine = evaluate(step.message)
    expect(engine.get('g_points_u1')).toBe(5)
    expect(engine.get('g_symbol_u1')).toBe('#3')
  })

  it.each([
    ["it's"],
    ['say "hi"'],
    ['back\\slash'],
    ['a;b = 1'],
    ['line1\nline2'],
    ['cr\r\nlf'],
    ['https://example.com/a'],
    ['/* not a comment */'],
    ['🎰👨‍👩‍👧'],
    ['1 + 2'],
    ['x = 1; y = 2'],
    ['\u2028sep'],
    [''],
  ])('特殊な文字列 %j が壊れない', (text) => {
    const engine = evaluate(buildVariableStep([{ variable: STR_ALL, value: text }]).message)
    expect(engine.get('g_text')).toBe(text)
  })

  it('特殊文字の文字列が、ほかの変数の代入を巻き込まない', () => {
    const engine = evaluate(
      buildVariableStep(
        [
          { variable: STR, value: "';evil = 1;'" },
          { variable: NUM, value: 7 },
        ],
        'u1'
      ).message
    )
    expect(engine.has('evil')).toBe(false)
    expect(engine.get('g_points_u1')).toBe(7)
  })

  it('userId が変数名に使えない文字なら test に置き換える', () => {
    expect(buildVariableStep([{ variable: STR, value: 'a' }], 'あ-1').message).toBe("g_symbol_test = 'a'")
  })
})

describe('toStringLiteral', () => {
  it('; は \\u003b にする', () => {
    expect(toStringLiteral('a;b')).toBe("'a\\u003bb'")
  })
})
