// src/console/control/UsersConsole/scripts/usersConsole.test.ts
import { describe, expect, it } from 'vitest'
import type { UserListItemType } from '@/types/api'
import {
  buildTeamTotals,
  chunkUpdates,
  commentCountLabel,
  countListedRecordTargets,
  parseScoreInput,
  pickTeams,
  relativeTimeOf,
  scoreDelta,
  sortUsers,
} from './usersConsole'

const user = (userId: string, team: UserListItemType['team'], score = 0): UserListItemType =>
  ({ userId, team, score }) as UserListItemType

describe('parseScoreInput', () => {
  it.each([
    ['12', 12],
    ['-3', -3],
    ['1.5', 1.5],
    [' 7 ', 7],
    ['1e3', 1000],
    ['', null],
    ['   ', null],
    ['abc', null],
    ['Infinity', null],
  ])('入力 %j を %j に変換する', (value, expected) => {
    expect(parseScoreInput(value)).toBe(expected)
  })
})

describe('scoreDelta', () => {
  it.each([
    [5, 12, 7],
    [12, 5, -7],
    [0, -3, -3],
    [4, 4, 0],
    [0.5, 1.5, 1],
  ])('現在値 %j を目標値 %j にする差分は %j', (current, target, expected) => {
    expect(scoreDelta(current, target)).toBe(expected)
  })

  it('有限でない差分は 0 (送らない)', () => {
    expect(scoreDelta(0, Infinity)).toBe(0)
    expect(scoreDelta(0, NaN)).toBe(0)
  })
})

describe('countListedRecordTargets', () => {
  it('得点がある人と、得点0でもチーム所属の人を数える', () => {
    const users = [user('a', 'primary'), user('b', null, 10), user('c', null), user('d', 'info', 5)]
    expect(countListedRecordTargets(users)).toBe(3)
  })

  it('対象がいなければ 0', () => {
    expect(countListedRecordTargets([user('a', null), user('b', null)])).toBe(0)
    expect(countListedRecordTargets([])).toBe(0)
  })
})

describe('chunkUpdates', () => {
  it('200件を超える更新を200件ずつに分割する', () => {
    const updates = Array.from({ length: 450 }, (_, index) => index)
    const chunks = chunkUpdates(updates)
    expect(chunks.map((chunk) => chunk.length)).toEqual([200, 200, 50])
    expect(chunks.flat()).toEqual(updates)
  })
})

describe('buildTeamTotals', () => {
  it('メンバー得点とチーム自体の得点を合算する', () => {
    const users = [user('a', 'error', 5), user('b', 'error', 3), user('c', 'info', 10), user('d', null, 99)]
    const totals = buildTeamTotals(users, pickTeams(3), { error: 4, info: -2 })
    expect(totals.map((t) => [t.team, t.totalScore])).toEqual([
      ['error', 12],
      ['info', 8],
      ['warning', 0],
    ])
    expect(totals[0]).toMatchObject({ memberScore: 8, teamScore: 4, totalScore: 12, memberCount: 2 })
    expect(totals[1]).toMatchObject({ memberScore: 10, teamScore: -2, totalScore: 8, memberCount: 1 })
  })

  it('メンバーがいないチームも、チーム得点を含めて集計する', () => {
    const totals = buildTeamTotals([], pickTeams(2), { error: 7 })
    expect(totals.map((t) => t.team)).toEqual(['error', 'info'])
    expect(totals[0]).toMatchObject({ totalScore: 7, teamScore: 7, memberCount: 0 })
    expect(totals[1]).toMatchObject({ totalScore: 0, teamScore: 0, memberCount: 0 })
  })

  it('使っていないチームのメンバーは合計に含めない', () => {
    const totals = buildTeamTotals([user('a', 'neutral', 7)], pickTeams(2))
    expect(totals.map((t) => t.team)).toEqual(['error', 'info'])
    expect(totals.reduce((sum, t) => sum + t.totalScore, 0)).toBe(0)
  })

  it('チーム数 1 でも、先頭のチームだけを使う', () => {
    expect(pickTeams(1)).toEqual(['error'])
    expect(buildTeamTotals([user('a', 'error', 2)], pickTeams(1))[0]).toMatchObject({ memberCount: 1 })
  })
})

describe('sortUsers', () => {
  const namedUser = (
    userId: string,
    userName: string,
    team: UserListItemType['team'],
    score: number,
    extra: Partial<UserListItemType> = {}
  ) => ({ userId, userName, team, score, giftPrice: 0, lastCommentAt: 0, ...extra }) as UserListItemType
  const users = [
    namedUser('c', 'Charlie', 'info', 3, { giftPrice: 100, lastCommentAt: 300 }),
    namedUser('b', 'Bravo', null, 9, { giftPrice: 500, lastCommentAt: 100 }),
    namedUser('a', 'Alpha', 'error', 5, { giftPrice: 300, lastCommentAt: 200 }),
    namedUser('p', 'Pinned', 'info', 1, { giftPrice: 0, lastCommentAt: 400 }),
    namedUser('h', 'Hidden', 'error', 7, { giftPrice: 900, lastCommentAt: 500 }),
  ]
  const pinnedIds = new Set(['p'])
  const hiddenIds = new Set(['h'])

  it('名前順を昇順・降順に切り替え、ピン留めは先頭、隠したユーザーは末尾に固定する', () => {
    expect(sortUsers(users, 'name', 'asc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'a',
      'b',
      'c',
      'h',
    ])
    expect(sortUsers(users, 'name', 'desc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'c',
      'b',
      'a',
      'h',
    ])
  })

  it('チーム順を昇順・降順に切り替え、チームなしは常に最後にする', () => {
    expect(sortUsers(users, 'team', 'asc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'a',
      'c',
      'b',
      'h',
    ])
    expect(sortUsers(users, 'team', 'desc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'c',
      'a',
      'b',
      'h',
    ])
  })

  it('得点順を昇順・降順に切り替え、ピン留めは先頭に固定する', () => {
    expect(sortUsers(users, 'score', 'desc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'b',
      'a',
      'c',
      'h',
    ])
    expect(sortUsers(users, 'score', 'asc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'c',
      'a',
      'b',
      'h',
    ])
  })

  it('新着順は最終コメント時刻の新しい順。未コメント (0) は末尾に来る', () => {
    expect(sortUsers(users, 'recent', 'desc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'c',
      'a',
      'b',
      'h',
    ])
    const withSilent = [...users, namedUser('s', 'Silent', null, 0)]
    expect(sortUsers(withSilent, 'recent', 'desc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'c',
      'a',
      'b',
      's',
      'h',
    ])
  })

  it('ギフト金額順は金額の大きい順。同額は名前順', () => {
    expect(sortUsers(users, 'gift', 'desc', pinnedIds, hiddenIds).map((user) => user.userId)).toEqual([
      'p',
      'b',
      'a',
      'c',
      'h',
    ])
    const tied = [
      namedUser('x', 'Xray', null, 0, { giftPrice: 100 }),
      namedUser('w', 'Whisky', null, 0, { giftPrice: 100 }),
    ]
    expect(sortUsers(tied, 'gift', 'desc').map((user) => user.userId)).toEqual(['w', 'x'])
  })
})

describe('relativeTimeOf', () => {
  const now = 1_700_000_000_000
  it.each([
    [now, { kind: 'justNow' }],
    [now - 59_000, { kind: 'justNow' }],
    [now - 60_000, { kind: 'minutes', value: 1 }],
    [now - 59 * 60_000, { kind: 'minutes', value: 59 }],
    [now - 60 * 60_000, { kind: 'hours', value: 1 }],
    [now - 23 * 3_600_000, { kind: 'hours', value: 23 }],
    [now - 24 * 3_600_000, { kind: 'days', value: 1 }],
    [now - 72 * 3_600_000, { kind: 'days', value: 3 }],
    [now + 60_000, { kind: 'justNow' }],
  ])('%j は %j', (lastCommentAt, expected) => {
    expect(relativeTimeOf(lastCommentAt, now)).toEqual(expected)
  })
})

describe('commentCountLabel', () => {
  it('総合数が取れていれば「💬総合(+この枠)」', () => {
    expect(commentCountLabel({ commentCount: 125, streamCommentCount: 3 })).toBe('💬125(+3)')
    expect(commentCountLabel({ commentCount: 125, streamCommentCount: 0 })).toBe('💬125')
  })

  it('総合数が 0 のときは、この枠の数だけを出す', () => {
    expect(commentCountLabel({ commentCount: 0, streamCommentCount: 3 })).toBe('💬3')
    expect(commentCountLabel({ commentCount: 0, streamCommentCount: 0 })).toBe('💬0')
  })
})
