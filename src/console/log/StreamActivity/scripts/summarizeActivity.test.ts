// src/console/log/StreamActivity/scripts/summarizeActivity.test.ts
import { describe, expect, it } from 'vitest'
import type { StreamActivityUserType } from '@/types/api'
import { displayName, sortActivityUsers, summarizeActivity } from './summarizeActivity'

const user = (userId: string, tc: number, no: number, giftPrice: number, userName = ''): StreamActivityUserType => ({
  userId,
  userName,
  profileImage: '',
  tc,
  no,
  giftPrice,
})

const users = [user('a', 100, 3, 0), user('b', 10, 8, 500), user('c', 50, 8, 5000), user('d', 200, 1, 500)]

describe('sortActivityUsers', () => {
  it('no (この配信のコメント数) の多い順。同じ値は tc の多い順', () => {
    expect(sortActivityUsers(users, 'no').map((u) => u.userId)).toEqual(['c', 'b', 'a', 'd'])
  })

  it('ギフト金額の多い順。同じ値は no の多い順', () => {
    expect(sortActivityUsers(users, 'giftPrice').map((u) => u.userId)).toEqual(['c', 'b', 'd', 'a'])
  })

  it('総数 (tc) の多い順', () => {
    expect(sortActivityUsers(users, 'tc').map((u) => u.userId)).toEqual(['d', 'a', 'c', 'b'])
  })

  it('すべて同じ値なら userId 順で、元の配列は変えない', () => {
    const same = [user('b', 1, 1, 1), user('a', 1, 1, 1)]
    expect(sortActivityUsers(same, 'no').map((u) => u.userId)).toEqual(['a', 'b'])
    expect(same.map((u) => u.userId)).toEqual(['b', 'a'])
  })
})

describe('summarizeActivity', () => {
  it('参加ユーザー数・合計コメント数 (no の合計)・合計ギフト金額', () => {
    expect(summarizeActivity(users)).toEqual({ userCount: 4, totalComments: 20, totalGiftPrice: 6000 })
  })

  it('ユーザーがいなければすべて 0', () => {
    expect(summarizeActivity([])).toEqual({ userCount: 0, totalComments: 0, totalGiftPrice: 0 })
  })
})

describe('displayName', () => {
  it('名前があれば名前、なければ userId', () => {
    expect(displayName(user('abc', 1, 1, 0, 'たろう'))).toBe('たろう')
    expect(displayName(user('abc', 1, 1, 0))).toBe('abc')
  })
})
