// src/engine/ContentPlaceholder/parser.test.ts
import { describe, expect, it } from 'vitest'
import { parseInlineValues } from './parser'

describe('parseInlineValues', () => {
  it('クォートで囲んだ値をカンマで分ける', () => {
    expect(parseInlineValues(`'a', 'b', "c"`)).toEqual(['a', 'b', 'c'])
  })

  it('別種のクォートは値の一部として扱う', () => {
    expect(parseInlineValues(`"it's", 'say "hi"'`)).toEqual(["it's", 'say "hi"'])
  })

  it('\\\' \\" \\\\ はその記号として扱う', () => {
    expect(parseInlineValues(String.raw`'it\'s', 'a\\', "q\"q"`)).toEqual(["it's", 'a\\', 'q"q'])
  })

  it('末尾のバックスラッシュ(\\\\)の後でも、閉じクォートが効く', () => {
    expect(parseInlineValues(String.raw`'a\\', 'b'`)).toEqual(['a\\', 'b'])
  })
})
