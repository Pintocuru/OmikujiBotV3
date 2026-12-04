// src/console/control/UsersConsole/scripts/usersConsole.test.ts
import { describe, expect, it } from 'vitest'
import type { UserListItemType } from '@/types/api'
import { buildTeamScoreUpdates, buildTeamTotals, chunkUpdates, pickTeams } from './usersConsole'

const user = (userId: string, team: UserListItemType['team'], score = 0): UserListItemType =>
  ({ userId, team, score }) as UserListItemType

describe('buildTeamScoreUpdates', () => {
  it('指定チームのメンバーだけに加算更新を作る', () => {
    const users = [user('a', 'primary'), user('b', 'info'), user('c', 'primary'), user('d', null)]

    expect(buildTeamScoreUpdates(users, 'primary', 5)).toEqual([
      { userId: 'a', addScore: 5 },
      { userId: 'c', addScore: 5 },
    ])
  })

  it('負数を減算として扱う', () => {
    expect(buildTeamScoreUpdates([user('a', 'success')], 'success', -3)).toEqual([{ userId: 'a', addScore: -3 }])
  })

  it('メンバーがいないチームや0・不正値では更新を作らない', () => {
    const users = [user('a', 'primary')]

    expect(buildTeamScoreUpdates(users, 'info', 1)).toEqual([])
    expect(buildTeamScoreUpdates(users, 'primary', 0)).toEqual([])
    expect(buildTeamScoreUpdates(users, 'primary', Number.NaN)).toEqual([])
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
  it('合計をメンバーの得点とチーム得点に分け、合計の高い順に並べる', () => {
    const users = [user('a', 'error', 5), user('b', 'error', 3), user('c', 'info', 10), user('d', null, 99)]
    const totals = buildTeamTotals(users, pickTeams(3), { info: 4, warning: 20 })

    expect(totals.map((t) => [t.team, t.totalScore])).toEqual([
      ['warning', 20], // メンバーがいなくても、チーム得点があれば並ぶ
      ['info', 14],
      ['error', 8],
    ])
    expect(totals[1]).toMatchObject({ memberScore: 10, teamScore: 4, memberCount: 1 })
  })

  it('メンバーもチーム得点もないチームも、使うチームなら含める (チーム得点を付けられる)', () => {
    const totals = buildTeamTotals([], pickTeams(2))
    expect(totals.map((t) => t.team)).toEqual(['error', 'info'])
    expect(totals.every((t) => t.totalScore === 0 && t.memberCount === 0)).toBe(true)
  })

  it('使っていないチームのメンバーとチーム得点は合計に含めない', () => {
    const totals = buildTeamTotals([user('a', 'neutral', 7)], pickTeams(2), { neutral: 5 })
    expect(totals.map((t) => t.team)).toEqual(['error', 'info'])
    expect(totals.reduce((sum, t) => sum + t.totalScore, 0)).toBe(0)
  })

  it('チーム数 1 でも、先頭のチームだけを使う', () => {
    expect(pickTeams(1)).toEqual(['error'])
    expect(buildTeamTotals([user('a', 'error', 2)], pickTeams(1))[0]).toMatchObject({ team: 'error', memberCount: 1 })
  })
})
