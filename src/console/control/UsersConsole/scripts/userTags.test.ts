// src/console/control/UsersConsole/scripts/userTags.test.ts
import { describe, expect, it } from 'vitest'
import { USER_TAG_KEY_MAX_LENGTH, USER_TAG_VALUE_MAX_LENGTH } from '@/types/api'
import { buildUserTags, sameUserTags, userTagEntries } from './userTags'

describe('userTagEntries', () => {
  it('key/value の組を key 順に返す', () => {
    expect(userTagEntries({ pref: '静岡県', birthday: '12月' })).toEqual([
      { key: 'birthday', value: '12月' },
      { key: 'pref', value: '静岡県' },
    ])
  })

  it('空の tags では空配列を返す', () => {
    expect(userTagEntries({})).toEqual([])
  })
})

describe('buildUserTags', () => {
  it('value の訂正・空文字・key の追加を Record にする', () => {
    expect(
      buildUserTags([
        { key: 'pref', value: '群馬県' },
        { key: 'birthday', value: '' },
        { key: ' role ', value: '参加者' },
      ])
    ).toEqual({ tags: { pref: '群馬県', birthday: '', role: '参加者' } })
  })

  it('key・value とも空の追加途中の行は無視し、全行削除では空の Record になる', () => {
    expect(buildUserTags([{ key: '', value: '' }])).toEqual({ tags: {} })
    expect(buildUserTags([])).toEqual({ tags: {} })
  })

  it.each([
    ['value だけある行', [{ key: ' ', value: '静岡県' }], 'empty-key'],
    ['key が上限超過', [{ key: 'k'.repeat(USER_TAG_KEY_MAX_LENGTH + 1), value: '' }], 'key-too-long'],
    ['保存できない key', [{ key: '__proto__', value: '' }], 'unsafe-key'],
    ['value が上限超過', [{ key: 'pref', value: 'v'.repeat(USER_TAG_VALUE_MAX_LENGTH + 1) }], 'value-too-long'],
    [
      'key の重複',
      [
        { key: 'pref', value: '静岡県' },
        { key: ' pref ', value: '群馬県' },
      ],
      'duplicate-key',
    ],
  ] as const)('%s はエラーにする', (_label, drafts, error) => {
    expect(buildUserTags(drafts)).toEqual({ error })
  })
})

describe('sameUserTags', () => {
  it('順序が違っても同じ内容なら true', () => {
    expect(sameUserTags({ pref: '静岡県', birthday: '' }, { birthday: '', pref: '静岡県' })).toBe(true)
  })

  it('value の変更・key の追加削除を検出する', () => {
    expect(sameUserTags({ pref: '静岡県' }, { pref: '' })).toBe(false)
    expect(sameUserTags({ pref: '静岡県' }, {})).toBe(false)
    expect(sameUserTags({}, { pref: '静岡県' })).toBe(false)
  })
})
