// server/core/utils/scoreRecordSnapshot.test.ts
import { describe, expect, it } from 'vitest'
import type { UserListItemType, UserStatsControlType } from '@/types/api'
import { buildRecordTeamNames, buildRecordTeamScores, buildRecordUsers } from './scoreRecordSnapshot'

const item = (userId: string, score: number, team: UserListItemType['team']): UserListItemType =>
  ({ userId, userName: `name-${userId}`, profileImage: '', score, team }) as UserListItemType

const control = (patch: Partial<UserStatsControlType>): UserStatsControlType => ({ rev: 1, updatedAt: 1, ...patch })

describe('buildRecordUsers', () => {
  it('チームに所属している、または得点があるユーザーだけを記録する', () => {
    const list = [item('a', 5, null), item('b', 0, 'primary'), item('c', 0, null), item('d', -2, null)]
    expect(buildRecordUsers(list, new Map()).map((user) => user.userId)).toEqual(['a', 'b', 'd'])
  })

  it('ユーザーリストにいない人も、得点かチームがあれば記録する', () => {
    const controls = new Map<string, UserStatsControlType>([
      ['a', control({ score: 9 })], // リストにいる人は二重に載せない
      ['gone', control({ score: 7, team: 'info' })],
      ['teamOnly', control({ team: 'error' })],
      ['empty', control({ score: 0 })],
      ['removed', control({ score: 3, isManual: true, isRemoved: true })],
    ])
    const users = buildRecordUsers([item('a', 9, null)], controls)
    expect(users.map((user) => user.userId)).toEqual(['a', 'gone', 'teamOnly'])
    expect(users[1]).toEqual({ userId: 'gone', userName: '', profileImage: '', score: 7, team: 'info' })
  })

  it('リストにいないユーザーは操作結果に保存した名前とアイコンを記録する', () => {
    const controls = new Map<string, UserStatsControlType>([
      ['cleared', control({ score: 4, userName: '配信者名', profileImage: 'https://example.com/avatar.png' })],
    ])
    expect(buildRecordUsers([], controls)).toEqual([
      {
        userId: 'cleared',
        userName: '配信者名',
        profileImage: 'https://example.com/avatar.png',
        score: 4,
        team: null,
      },
    ])
  })
})

describe('buildRecordTeamNames', () => {
  it('付けた名前を優先し、ないチームは初期の名前にする', () => {
    const names = buildRecordTeamNames({ primary: '紅組' })
    expect(names.primary).toBe('紅組')
    expect(names.error).toBe('チーム1')
    expect(names.neutral).toBe('チーム8')
  })
})

describe('buildRecordTeamScores', () => {
  it('0 のチームを除く', () => {
    expect(buildRecordTeamScores({ primary: 3, info: 0, error: -1 })).toEqual({ primary: 3, error: -1 })
  })
})
