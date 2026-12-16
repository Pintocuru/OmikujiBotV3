// src/editor/helpers/IconKeyChanger/compositeKey.test.ts
import { describe, expect, it } from 'vitest'
import { parseCompositeKey, toCompositeKey } from './compositeKey'

describe('compositeKey', () => {
  it.each([
    ['chocolate', 'default'],
    ['a:b', 'c:d'],
    ['', ''],
    ['キャラ"1"', "笑顔'x'"],
  ])('(%j, %j) を往復できる', (characterKey, iconKey) => {
    expect(parseCompositeKey(toCompositeKey(characterKey, iconKey))).toEqual({ characterKey, iconKey })
  })

  it('区切りが違うだけのペアは別のキーになる', () => {
    expect(toCompositeKey('a:b', 'c')).not.toBe(toCompositeKey('a', 'b:c'))
  })
})
