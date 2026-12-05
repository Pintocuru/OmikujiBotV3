// src/console/control/UsersConsole/scripts/userReset.test.ts
import { describe, expect, it } from 'vitest'
import type { TeamScoresType, UserListItemType, UserStatsResetScopeType } from '@/types/api'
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

const scopes: UserStatsResetScopeType[] = ['score', 'management', 'awards', 'all']

describe('applyUserStatsReset', () => {
  it('score: 全員の得点とチーム得点をリセットする', () => {
    const result = applyUserStatsReset(createState(), 'score')

    expect(result.users.map(({ score }) => score)).toEqual([0, 0])
    expect(result.users[0]).toMatchObject({
      team: 'primary',
      order: 2,
      pinned: true,
      tags: { role: '参加者' },
      title: '称号',
      badges: [{ url: 'badge.png', label: 'バッジ' }],
    })
    expect(result.teamScores).toEqual({})
  })

  it('management: 管理項目だけをリセットし、チーム得点は同じ参照を返す', () => {
    const state = createState()
    const result = applyUserStatsReset(state, 'management')

    expect(result.users).toHaveLength(2)
    expect(result.users[0]).toMatchObject({
      score: 42,
      team: null,
      order: null,
      pinned: false,
      tags: {},
      title: '称号',
      badges: [{ url: 'badge.png', label: 'バッジ' }],
    })
    expect(result.teamScores).toBe(state.teamScores)
  })

  it('awards: 二つ名とバッジだけをリセットし、チーム得点は同じ参照を返す', () => {
    const state = createState()
    const result = applyUserStatsReset(state, 'awards')

    expect(result.users).toHaveLength(2)
    expect(result.users[0]).toMatchObject({
      score: 42,
      team: 'primary',
      order: 2,
      pinned: true,
      tags: { role: '参加者' },
      title: '',
      badges: [],
    })
    expect(result.teamScores).toBe(state.teamScores)
  })

  it('all: 手動ユーザーを除き、残ったユーザーの操作項目とチーム得点をリセットする', () => {
    const result = applyUserStatsReset(createState(), 'all')

    expect(result.users).toHaveLength(1)
    expect(result.users[0]).toMatchObject({
      score: 0,
      team: null,
      order: null,
      pinned: false,
      tags: {},
      title: '',
      badges: [],
    })
    expect(result.teamScores).toEqual({})
  })

  it.each(scopes)('%s: 表示情報とプラットフォーム由来情報は変更しない', (scope) => {
    const state = createState()
    const result = applyUserStatsReset(state, scope)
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
  })

  it.each(scopes)('%s: 入力のユーザー・配列・チーム得点を書き換えない', (scope) => {
    const state = createState()
    const before = structuredClone(state)

    applyUserStatsReset(state, scope)

    expect(state).toEqual(before)
  })
})
