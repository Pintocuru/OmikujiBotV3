// server/core/handlers/userStatsHandler.updateUser.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'

const state = vi.hoisted(() => ({ userStats: null as any }))

vi.mock('@server/core/services/fileSystemService', () => ({
  loadFile: async (_root: string | null, name: string) => {
    if (name !== 'userStats.json' || state.userStats === null)
      throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return JSON.parse(JSON.stringify(state.userStats))
  },
  saveFile: async (_root: string | null, name: string, content: string) => {
    if (name === 'userStats.json') state.userStats = JSON.parse(content)
  },
  moveFile: async () => undefined,
}))
vi.mock('@server/core/services/userListService', () => ({
  getCommentUsers: () => [],
  resetCommentUsers: () => undefined,
  seedCommentUsers: () => undefined,
}))
vi.mock('@server/core/services/streamActivityService', () => ({ getStreamActivity: () => new Map() }))

type Handler = typeof import('./userStatsHandler')

describe('userStatsHandler: ユーザー情報の更新経路 (addScore / set / badges)', () => {
  let handler: Handler

  beforeEach(async () => {
    vi.resetModules()
    state.userStats = null
    handler = await import('./userStatsHandler')
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('addScore は正の値で加算し、負の値で減算し、0 では変化しない', async () => {
    await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 10 }] })
    await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: -4 }] })
    expect(state.userStats.users.u1.score).toBe(6)

    const result = await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 0 }] })
    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.score).toBe(6)
  })

  it('set に score を入れても置換として適用されない', async () => {
    await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 5 }] })
    const result = await handler.updateUserStats({ updates: [{ userId: 'u1', set: { score: 99, title: '称号' } }] })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.score).toBe(5)
    expect(state.userStats.users.u1.title).toBe('称号')
  })

  it('set に badges を入れても置換として適用されず、付与済みのバッジが残る', async () => {
    const a = { url: 'a', label: 'A' }
    await handler.updateUserStats({ updates: [{ userId: 'u1', addBadges: [a] }] })
    const result = await handler.updateUserStats({
      updates: [{ userId: 'u1', set: { badges: [{ url: 'x', label: 'X' }], pinned: true } as any }],
    })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.badges).toEqual([a])
    expect(state.userStats.users.u1.pinned).toBe(true)
  })

  it('保存済みの score / badges は load でそのまま読める', async () => {
    const badge = { url: 'a', label: 'A' }
    state.userStats = {
      revision: 2,
      baseRevision: 0,
      users: { u1: { rev: 2, updatedAt: 1, score: 7, badges: [badge], title: '覇者' } },
    }
    const result = await handler.loadUserStats()

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.users.u1).toMatchObject({ score: 7, badges: [badge], title: '覇者' })
  })

  it('tags は Record のまま保存・load-user-stats・load-users を往復し、空も {} で扱う', async () => {
    const added = await handler.addManualUser({ userName: 'タグユーザー' })
    expect(added.code).toBe(HTTP.OK)
    const { userId } = added.data
    const tags = { role: '参加者', note: '' }

    const updated = await handler.updateUserStats({ updates: [{ userId, set: { tags } }] })
    expect(updated.code).toBe(HTTP.OK)

    const loadedStats = await handler.loadUserStats()
    expect(loadedStats.code).toBe(HTTP.OK)
    expect(loadedStats.data.users[userId].tags).toEqual(tags)

    const loadedUsers = await handler.loadUsers()
    expect(loadedUsers.code).toBe(HTTP.OK)
    expect(loadedUsers.data.users.find((user: { userId: string }) => user.userId === userId).tags).toEqual(tags)

    await handler.updateUserStats({ updates: [{ userId, set: { tags: {} } }] })
    const loadedEmptyUsers = await handler.loadUsers()
    expect(loadedEmptyUsers.data.users.find((user: { userId: string }) => user.userId === userId).tags).toEqual({})
  })
})
