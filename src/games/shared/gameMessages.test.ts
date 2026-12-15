// src/games/shared/gameMessages.test.ts
import { describe, expect, it } from 'vitest'
import { checkGameMessages, defineGameMessages, type GameMessageCatalog } from './gameMessages'

const catalog: GameMessageCatalog<'hello' | 'bye'> = {
  ja: { hello: 'こんにちは{name}', bye: 'さようなら' },
  en: { hello: 'Hello {name}' },
}
const msg = defineGameMessages(catalog)

describe('defineGameMessages', () => {
  it('言語ごとの文言を引き、{name} を差し込む', () => {
    expect(msg('ja', 'hello', { name: 'A' })).toBe('こんにちはA')
    expect(msg('en', 'hello', { name: 'A' })).toBe('Hello A')
  })
  it('その言語に無いキー・辞書に無い言語は ja で補う', () => {
    expect(msg('en', 'bye')).toBe('さようなら')
    expect(msg('ko', 'hello', { name: 'A' })).toBe('こんにちはA')
    expect(msg(undefined, 'bye')).toBe('さようなら')
  })
  it('渡されなかった {name} はそのまま残す', () => {
    expect(msg('en', 'hello', {})).toBe('Hello {name}')
  })
})

describe('checkGameMessages', () => {
  it('キー欠落と {} の不一致を報告する', () => {
    const broken: GameMessageCatalog<'a' | 'b'> = {
      ja: { a: '{x}', b: 'b' },
      en: { a: '{y}' },
    }
    expect(checkGameMessages(broken, ['ja', 'en', 'ko'])).toEqual([
      'en.a: {} の差し込みが ja と違う',
      'ko.a: 未登録',
      'en.b: 未登録',
      'ko.b: 未登録',
    ])
  })
})
