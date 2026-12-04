// src/generator/stores/UserStats/UserStatsControlSync.test.ts
// 合成ビュー (UserStatsRecord) が、コメント由来の名簿 (UserStatsManager) と操作結果 (load-user-stats) から
// 作られることの確認。Manager のレコードには操作結果のフィールドがないことも検査する。
import { describe, expect, it } from 'vitest'
import { UserStatsManager } from '@/common/UserStats/UserStatsManager'
import { UserStatsControlSync } from './UserStatsControlSync'
import type { UserStatsControlType } from '@/types/api'
import type { OmikenCommentType } from '@/types/OmikenComment'

const comment = (userId: string, tc = 1): OmikenCommentType =>
  ({
    userId,
    userName: userId,
    profileImage: '',
    timestamp: 1000,
    giftPrice: 0,
    meta: { tc, lc: tc, no: tc, isAgain: false, isExternal: false },
  }) as OmikenCommentType

const control = (override: Partial<UserStatsControlType> = {}): UserStatsControlType => ({
  rev: 1,
  updatedAt: 1,
  ...override,
})

describe('UserStatsControlSync', () => {
  it('コメント由来の値に、操作結果を重ねた合成ビューを返す', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))

    sync.apply({ revision: 1, isFull: true, users: { a: control({ score: 7, team: 'success', tags: ['x'] }) } })

    expect(sync.getRecord('a')).toMatchObject({
      userId: 'a',
      tc: 1,
      giftPrice: 0,
      score: 7,
      team: 'success',
      tags: ['x'],
      badges: [],
    })
    expect(sync.getRecord('missing')).toBeNull()
  })

  it('操作結果がないユーザーは、既定値 (score 0 / team なし) で合成する', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('b'))

    expect(sync.getRecord('b')).toMatchObject({ userId: 'b', tc: 1, score: 0, team: null, tags: [], badges: [] })
  })

  it('名簿 (Manager) のレコードには、操作結果のフィールドがない', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    sync.apply({ revision: 1, isFull: true, users: { a: control({ score: 7, team: 'success' }) } })

    const entry = manager.get('a')
    expect(entry).not.toHaveProperty('score')
    expect(entry).not.toHaveProperty('team')
  })

  it('手動ユーザーは、コメントしなくても名簿に作られ、削除 (isRemoved) で消える', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)

    sync.apply({
      revision: 1,
      isFull: true,
      users: { 'manual:1': control({ isManual: true, userName: '手動さん', score: 3 }) },
    })
    expect(manager.get('manual:1')).toMatchObject({ userName: '手動さん' })
    expect(sync.getRecord('manual:1')).toMatchObject({ userName: '手動さん', score: 3 })

    sync.apply({
      revision: 2,
      isFull: true,
      users: { 'manual:1': control({ rev: 2, updatedAt: 2, isManual: true, userName: '手動さん', isRemoved: true }) },
    })
    expect(manager.get('manual:1')).toBeNull()
    expect(sync.getRecord('manual:1')).toBeNull()
  })

  it('isFull の取り込みで操作結果が差し替わり、含まれないユーザーは既定値に戻る', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    sync.apply({ revision: 1, isFull: true, users: { a: control({ score: 7 }) } })
    expect(sync.getRecord('a')).toMatchObject({ score: 7 })

    sync.apply({ revision: 2, isFull: true, users: {} })
    expect(sync.getRecord('a')).toMatchObject({ score: 0, team: null })
  })

  it('getAll は、名簿にいるユーザーの合成ビューを返す', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    manager.recordComment(comment('b'))
    sync.apply({ revision: 1, isFull: true, users: { a: control({ score: 5 }) } })

    expect(sync.getAll().map((u) => [u.userId, u.score].join(':'))).toEqual(['a:5', 'b:0'])
  })
})
