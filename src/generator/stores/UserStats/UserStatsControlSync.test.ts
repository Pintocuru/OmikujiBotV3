// src/generator/stores/UserStats/UserStatsControlSync.test.ts
// 合成ビュー (UserStatsRecord) が、コメント由来の名簿 (UserStatsManager) と操作結果 (load-user-stats) から
// 作られることの確認。Manager のレコードには操作結果のフィールドがないことも検査する。
import { describe, expect, it } from 'vitest'
import { shallowReactive } from 'vue'
import { UserStatsManager } from '@/common/UserStats/UserStatsManager'
import { UserStatsControlSync } from './UserStatsControlSync'
import { UserStatsLoadResponseSchema, type UserStatsControlType } from '@/types/api'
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

    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { a: control({ score: 7, team: 'success', tags: { role: 'x' } }) },
    })

    expect(sync.getRecord('a')).toMatchObject({
      userId: 'a',
      tc: 1,
      giftPrice: 0,
      score: 7,
      team: 'success',
      tags: { role: 'x' },
      title: '',
      badges: [],
    })
    expect(sync.getRecord('missing')).toBeNull()
  })

  it('操作結果がないユーザーは、既定値 (score 0 / team なし / 称号なし) で合成する', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('b'))

    expect(sync.getRecord('b')).toMatchObject({
      userId: 'b',
      tc: 1,
      score: 0,
      team: null,
      tags: {},
      title: '',
      badges: [],
    })
  })

  it('名簿 (Manager) のレコードには、操作結果のフィールドがない', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { a: control({ score: 7, team: 'success' }) },
    })

    const entry = manager.get('a')
    expect(entry).not.toHaveProperty('score')
    expect(entry).not.toHaveProperty('team')
    expect(entry).not.toHaveProperty('title')
  })

  it('称号 (title) とバッジ ({ url, label }[]) は、操作結果から合成ビューに載る', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))

    const badges = [{ url: 'https://example.com/badge.png', label: '優勝' }]
    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { a: control({ title: '不滅の挑戦者', badges }) },
    })

    expect(sync.getRecord('a')).toMatchObject({ title: '不滅の挑戦者', badges })
  })

  it('称号とバッジの差分 (since ポーリングの取り込み) が反映される', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    manager.recordComment(comment('b'))

    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { a: control({ rev: 1, updatedAt: 1, badges: [{ url: 'u1', label: 'l1' }] }) },
    })
    sync.apply({
      revision: 2,
      winner: null,
      teamScores: {},
      isFull: false,
      users: {
        a: control({ rev: 2, updatedAt: 2, title: '栄光の覇者', badges: [{ url: 'u2', label: 'l2' }] }),
        b: control({ rev: 2, updatedAt: 2, title: '常連' }),
      },
    })

    expect(sync.getRecord('a')).toMatchObject({ title: '栄光の覇者', badges: [{ url: 'u2', label: 'l2' }] })
    expect(sync.getRecord('b')).toMatchObject({ title: '常連', badges: [] })
  })

  it('手動ユーザーは、コメントしなくても名簿に作られ、削除 (isRemoved) で消える', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)

    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { 'manual:1': control({ isManual: true, userName: '手動さん', score: 3 }) },
    })
    expect(manager.get('manual:1')).toMatchObject({ userName: '手動さん' })
    expect(sync.getRecord('manual:1')).toMatchObject({ userName: '手動さん', score: 3 })

    sync.apply({
      revision: 2,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { 'manual:1': control({ rev: 2, updatedAt: 2, isManual: true, userName: '手動さん', isRemoved: true }) },
    })
    expect(manager.get('manual:1')).toBeNull()
    expect(sync.getRecord('manual:1')).toBeNull()
  })

  it('部分リセットは isFull=false の差分として各ユーザーへ反映される', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    manager.recordComment(comment('b'))

    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: {
        a: control({
          score: 12,
          team: 'success',
          order: 2,
          pinned: true,
          tags: { role: 'x' },
          title: '覇者',
          badges: [{ url: 'badge', label: '優勝' }],
        }),
        b: control({ score: 5, title: '常連' }),
      },
    })
    sync.apply({
      revision: 2,
      winner: null,
      teamScores: {},
      isFull: false,
      users: {
        a: control({
          rev: 2,
          updatedAt: 2,
          team: 'success',
          order: 2,
          pinned: true,
          tags: { role: 'x' },
          title: '覇者',
          badges: [{ url: 'badge', label: '優勝' }],
        }),
        b: control({ rev: 2, updatedAt: 2, score: 5, title: '常連' }),
      },
    })

    expect(sync.getRecord('a')).toMatchObject({
      score: 0,
      team: 'success',
      order: 2,
      pinned: true,
      tags: { role: 'x' },
      title: '覇者',
    })
    expect(sync.getRecord('b')).toMatchObject({ score: 5, team: null, title: '常連' })
  })

  it('isFull の取り込みで操作結果が差し替わり、含まれないユーザーは既定値に戻る', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { a: control({ score: 7, title: '覇者', badges: [{ url: 'u', label: 'l' }] }) },
    })
    expect(sync.getRecord('a')).toMatchObject({ score: 7, title: '覇者' })

    sync.apply({ revision: 2, winner: null, teamScores: {}, isFull: true, users: {} })
    expect(sync.getRecord('a')).toMatchObject({ score: 0, team: null, title: '', badges: [] })
  })

  it('getAll は、名簿にいるユーザーの合成ビューを返す', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))
    manager.recordComment(comment('b'))
    sync.apply({ revision: 1, winner: null, teamScores: {}, isFull: true, users: { a: control({ score: 5 }) } })

    expect(sync.getAll().map((u) => [u.userId, u.score].join(':'))).toEqual(['a:5', 'b:0'])
  })
})

describe('UserStatsControlSync.applyRoster', () => {
  const rosterUser = (override: Record<string, unknown> = {}) =>
    ({
      userId: 'seeded-1',
      userName: 'seeded',
      profileImage: '',
      isManual: false,
      commentCount: 12,
      streamCommentCount: 3,
      giftPrice: 500,
      lastCommentAt: 2000,
      lastComment: 'こんにちは',
      score: 0,
      team: null,
      order: null,
      pinned: false,
      tags: {},
      title: '',
      badges: [],
      platformBadges: [],
      platformAccessLevel: 'basic',
      ...override,
    }) as never

  it('名簿にいないユーザーを取り込み、操作結果と合成できる', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)

    sync.apply({
      revision: 1,
      winner: null,
      teamScores: {},
      isFull: true,
      users: { 'seeded-1': control({ score: 50, team: 'primary' }) },
    })
    expect(sync.getAll()).toHaveLength(0)

    sync.applyRoster([rosterUser()])
    expect(sync.getRecord('seeded-1')).toMatchObject({
      userId: 'seeded-1',
      tc: 12,
      no: 3,
      giftPrice: 500,
      lastComment: 'こんにちは',
      score: 50,
      team: 'primary',
    })
  })

  it('Generator 側の記録のほうが新しい場合は上書きしない', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('seeded-1', 20))

    sync.applyRoster([rosterUser({ lastCommentAt: 500, commentCount: 3 })])
    expect(manager.get('seeded-1')).toMatchObject({ tc: 20, lastVisit: 1000 })
  })

  it('サーバーのほうが新しい場合は取り込み、tc / giftPrice は後退させない', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('seeded-1', 20))

    sync.applyRoster([rosterUser({ lastCommentAt: 3000, commentCount: 5, giftPrice: 100 })])
    expect(manager.get('seeded-1')).toMatchObject({ tc: 20, giftPrice: 100, lastVisit: 3000 })
  })

  it('手動ユーザーは名簿取り込みでは作らない (操作結果が作る)', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)

    sync.applyRoster([rosterUser({ userId: 'manual:1', isManual: true })])
    expect(manager.get('manual:1')).toBeNull()
  })
})

describe('UserStatsControlSync: 優勝状態 (winner)', () => {
  const winnerValue = { team: 'success' as const, userId: 'a', declaredAt: 1000 }

  it('既定では優勝はなく (null)、apply で取り込まれる', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)

    expect(sync.winner).toBeNull()

    sync.apply({ revision: 1, isFull: true, users: { a: control() }, winner: winnerValue, teamScores: {} })
    expect(sync.winner).toEqual(winnerValue)
  })

  it('応答に winner がない (古いプラグイン) ときは、優勝は null のまま', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)

    // 古いプラグインの応答は winner を含まない。スキーマの default で null に正規化する
    const response = UserStatsLoadResponseSchema.parse({ revision: 1, isFull: true, users: {} })
    sync.apply(response)
    expect(sync.winner).toBeNull()
  })

  it('shallowReactive な保存先を渡すと、apply の取り込みで画面が追従する', () => {
    const manager = new UserStatsManager()
    const store = shallowReactive<{ current: typeof winnerValue | null }>({ current: null })
    const sync = new UserStatsControlSync(manager, new Map(), store)

    expect(sync.winner).toBeNull()

    sync.apply({ revision: 2, isFull: true, users: {}, winner: winnerValue, teamScores: {} })
    expect(store.current).toEqual(winnerValue)
    expect(sync.winner).toEqual(winnerValue)
  })

  it('優勝状態は合成ビュー (getRecord) には混ざらない', () => {
    const manager = new UserStatsManager()
    const sync = new UserStatsControlSync(manager)
    manager.recordComment(comment('a'))

    sync.apply({ revision: 1, isFull: true, users: { a: control() }, winner: winnerValue, teamScores: {} })

    expect(sync.getRecord('a')).not.toHaveProperty('winner')
  })
})

describe('UserStatsControlSync: チーム自体の得点 (teamScores)', () => {
  it('応答の teamScores を保持し、差分取得でも常に応答の値で置き換える', () => {
    const sync = new UserStatsControlSync(new UserStatsManager())
    expect(sync.teamScores).toEqual({})

    sync.apply({ revision: 1, isFull: true, users: {}, winner: null, teamScores: { success: 30 } })
    expect(sync.teamScores).toEqual({ success: 30 })

    sync.apply({ revision: 2, isFull: false, users: {}, winner: null, teamScores: { success: 45, error: -5 } })
    expect(sync.teamScores).toEqual({ success: 45, error: -5 })
  })

  it('応答に teamScores がない (古いプラグイン) ときは、空のまま', () => {
    const sync = new UserStatsControlSync(new UserStatsManager())
    const response = UserStatsLoadResponseSchema.parse({ revision: 1, isFull: true, users: {} })
    sync.apply(response)
    expect(sync.teamScores).toEqual({})
  })
})
