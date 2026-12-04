// src/console/control/UsersConsole/scripts/usersConsole.test.ts
import { describe, expect, it } from 'vitest'
import type { UserListItemType } from '@/types/api'
import { buildTeamScoreUpdates, chunkUpdates } from './usersConsole'

const user = (userId: string, team: UserListItemType['team']): UserListItemType =>
  ({ userId, team } as UserListItemType)

describe('buildTeamScoreUpdates', () => {
  it('指定チームのメンバーだけに加算更新を作る', () => {
    const users = [user('a', 'primary'), user('b', 'info'), user('c', 'primary'), user('d', null)]

    expect(buildTeamScoreUpdates(users, 'primary', 5)).toEqual([
      { userId: 'a', addScore: 5 },
      { userId: 'c', addScore: 5 },
    ])
  })

  it('負数を減算として扱う', () => {
    expect(buildTeamScoreUpdates([user('a', 'success')], 'success', -3)).toEqual([
      { userId: 'a', addScore: -3 },
    ])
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
