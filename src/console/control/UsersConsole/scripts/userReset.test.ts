// src/console/control/UsersConsole/scripts/userReset.test.ts
import { describe, expect, it } from 'vitest'
import type { UserListItemType, UserStatsResetTargetType } from '@/types/api'
import { applyUserStatsReset, type UserResetState } from './userReset'

const createUser = (overrides: Partial<UserListItemType> = {}): UserListItemType => ({
  userId: 'user-1',
  userName: 'ユーザー',
  profileImage: 'profile.png',
  isManual: false,
  commentCount: 12,
  streamCommentCount: 3,
  giftPrice: 500,
  lastCommentAt: 123456,
  lastComment: 'こんにちは',
  score: 42,
  team: 'primary',
  order: 2,
  pinned: true,
  tags: { role: '参加者' },
  title: '称号',
  badges: [{ url: 'badge.png', label: 'バッジ' }],
  platformBadges: [{ url: 'platform.png', label: 'プラットフォーム' }],
  platformAccessLevel: 'basic',
  ...overrides,
})

const createState = (): UserResetState => ({
  users: [createUser(), createUser({ userId: 'manual-1', userName: '手動ユーザー', isManual: true })],
  teamScores: { error: 4 },
})

const targetSets: UserStatsResetTargetType[][] = [
  ['score'],
  ['teamScore'],
  ['team'],
  ['tags', 'title', 'badges'],
  ['score', 'teamScore', 'team', 'tags', 'title', 'badges'],
]

describe('applyUserStatsReset', () => {
  it('score: ユーザーの得点だけをリセットし、チーム自体の得点は残す', () => {
    const state = createState()
    const result = applyUserStatsReset(state, ['score'])

    expect(result.users.map(({ score }) => score)).toEqual([0, 0])
    expect(result.users[0]).toMatchObject({
      team: 'primary',
      order: 2,
      pinned: true,
      tags: { role: '参加者' },
      title: '称号',
      badges: [{ url: 'badge.png', label: 'バッジ' }],
    })
    expect(result.teamScores).toBe(state.teamScores)
  })

  it('teamScore: チーム自体の得点だけをリセットする', () => {
    const result = applyUserStatsReset(createState(), ['teamScore'])

    expect(result.users[0]).toMatchObject({ score: 42, team: 'primary' })
    expect(result.teamScores).toEqual({})
  })

  it('team: チーム所属だけをリセットし、並び順・ピン・タグは残す', () => {
    const state = createState()
    const result = applyUserStatsReset(state, ['team'])

    expect(result.users).toHaveLength(2)
    expect(result.users[0]).toMatchObject({
      score: 42,
      team: null,
      order: 2,
      pinned: true,
      tags: { role: '参加者' },
      title: '称号',
      badges: [{ url: 'badge.png', label: 'バッジ' }],
    })
    expect(result.teamScores).toBe(state.teamScores)
  })

  it('複数項目をまとめてリセットできる', () => {
    const result = applyUserStatsReset(createState(), ['tags', 'title', 'badges'])

    expect(result.users[0]).toMatchObject({
      score: 42,
      team: 'primary',
      order: 2,
      pinned: true,
      tags: {},
      title: '',
      badges: [],
    })
  })

  it('全項目を選んでも手動ユーザー・並び順・ピンは残る', () => {
    const result = applyUserStatsReset(createState(), ['score', 'teamScore', 'team', 'tags', 'title', 'badges'])

    expect(result.users).toHaveLength(2)
    expect(result.users[0]).toMatchObject({
      score: 0,
      team: null,
      order: 2,
      pinned: true,
      tags: {},
      title: '',
      badges: [],
    })
    expect(result.teamScores).toEqual({})
  })

  it.each(targetSets.map((targets) => ({ targets })))(
    '$targets: 表示情報とプラットフォーム由来情報は変更しない',
    ({ targets }) => {
      const result = applyUserStatsReset(createState(), targets)
      const user = result.users.find(({ userId }) => userId === 'user-1')

      expect(user).toMatchObject({
        userName: 'ユーザー',
        profileImage: 'profile.png',
        commentCount: 12,
        streamCommentCount: 3,
        giftPrice: 500,
        lastCommentAt: 123456,
        platformBadges: [{ url: 'platform.png', label: 'プラットフォーム' }],
        platformAccessLevel: 'basic',
      })
    }
  )

  it.each(targetSets.map((targets) => ({ targets })))(
    '$targets: 入力のユーザー・配列・チーム得点を書き換えない',
    ({ targets }) => {
      const state = createState()
      const before = structuredClone(state)

      applyUserStatsReset(state, targets)

      expect(state).toEqual(before)
    }
  )
})
