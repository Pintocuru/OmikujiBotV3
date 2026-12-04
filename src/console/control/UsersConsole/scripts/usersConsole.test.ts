// src/console/control/UsersConsole/scripts/usersConsole.test.ts
import { describe, expect, it } from 'vitest'
import type { UserListItemType } from '@/types/api'
import { buildTeamTotals, chunkUpdates, pickTeams } from './usersConsole'

const user = (userId: string, team: UserListItemType['team'], score = 0): UserListItemType =>
  ({ userId, team, score }) as UserListItemType

describe('chunkUpdates', () => {
  it('200件を超える更新を200件ずつに分割する', () => {
    const updates = Array.from({ length: 450 }, (_, index) => index)
    const chunks = chunkUpdates(updates)

    expect(chunks.map((chunk) => chunk.length)).toEqual([200, 200, 50])
    expect(chunks.flat()).toEqual(updates)
  })
})

describe('buildTeamTotals', () => {
  it('合計をメンバーの得点とチーム得点に分け、色順に並べる', () => {
    const users = [user('a', 'error', 5), user('b', 'error', 3), user('c', 'info', 10), user('d', null, 99)]
    const totals = buildTeamTotals(users, pickTeams(3))

    expect(totals.map((t) => [t.team, t.totalScore])).toEqual([
      ['error', 8],
      ['info', 14],
      ['warning', 0],
    ])
    expect(totals[1]).toMatchObject({ memberScore: 10, teamScore: 0, totalScore: 10, memberCount: 1 })
  })

  it('メンバーがいないチームも、使うチームなら含める', () => {
    const totals = buildTeamTotals([], pickTeams(2))
    expect(totals.map((t) => t.team)).toEqual(['error', 'info'])
    expect(totals.every((t) => t.totalScore === 0 && t.memberCount === 0)).toBe(true)
  })

  it('使っていないチームのメンバーとチーム得点は合計に含めない', () => {
    const totals = buildTeamTotals([user('a', 'neutral', 7)], pickTeams(2))
    expect(totals.map((t) => t.team)).toEqual(['error', 'info'])
    expect(totals.reduce((sum, t) => sum + t.totalScore, 0)).toBe(0)
  })

  it('チーム数 1 でも、先頭のチームだけを使う', () => {
    expect(pickTeams(1)).toEqual(['error'])
    expect(buildTeamTotals([user('a', 'error', 2)], pickTeams(1))[0]).toMatchObject({ team: 'error', memberCount: 1 })
  })
})
