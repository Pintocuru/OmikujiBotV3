// server/core/handlers/userStatsHandler.winner.test.ts
// 優勝宣言 (declare-winner) の経路と、リセットとの連動の確認。
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'

const state = vi.hoisted(() => ({
  userStats: null as any,
  commentUsers: [] as { userId: string }[],
}))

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
  getCommentUsers: () => state.commentUsers,
  resetCommentUsers: () => undefined,
  seedCommentUsers: () => undefined,
}))
vi.mock('@server/core/services/streamActivityService', () => ({ getStreamActivity: () => new Map() }))

type Handler = typeof import('./userStatsHandler')

describe('userStatsHandler: 優勝宣言 (declare-winner)', () => {
  let handler: Handler

  beforeEach(async () => {
    vi.resetModules()
    state.userStats = null
    state.commentUsers = [{ userId: 'c1' }, { userId: 'c2' }]
    handler = await import('./userStatsHandler')
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('チーム優勝を宣言すると、winner に載り revision が進む', async () => {
    const result = await handler.declareWinner({ team: 'success' })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.revision).toBe(1)
    expect(result.data.winner).toMatchObject({ team: 'success', userId: null })
    expect(state.userStats.winner).toMatchObject({ team: 'success', userId: null })
  })

  it('個人優勝 (コメント由来の名簿にいる userId) を宣言できる', async () => {
    const result = await handler.declareWinner({ userId: 'c1' })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.winner).toMatchObject({ team: null, userId: 'c1' })
  })

  it('個人優勝 (操作結果にいる userId) も宣言できる', async () => {
    await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 1 }] })
    const result = await handler.declareWinner({ userId: 'u1' })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.winner).toMatchObject({ team: null, userId: 'u1' })
  })

  it('存在しない userId の宣言は 400 になり、保存データを変更しない', async () => {
    const before = await handler.declareWinner({ team: 'success' })
    expect(before.code).toBe(HTTP.OK)

    const result = await handler.declareWinner({ userId: 'unknown' })

    expect(result.code).toBe(HTTP.BAD_REQUEST)
    expect(state.userStats.winner).toMatchObject({ team: 'success', userId: null })
  })

  it('同じチームをもう一度送ると解除 (トグル) になり、revision が進む', async () => {
    await handler.declareWinner({ team: 'success' })
    const result = await handler.declareWinner({ team: null })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.winner).toBeNull()
    expect(result.data.revision).toBe(2)
    expect(state.userStats.winner).toBeNull()
  })

  it('別のチームを送ると切り替わる', async () => {
    await handler.declareWinner({ team: 'success' })
    const result = await handler.declareWinner({ team: 'warning' })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.winner).toMatchObject({ team: 'warning', userId: null })
  })

  it('同じ宣言の再送では revision を進めない', async () => {
    await handler.declareWinner({ team: 'success' })
    const result = await handler.declareWinner({ team: 'success' })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.revision).toBe(1)
    expect(result.data.winner).toMatchObject({ team: 'success', userId: null })
  })

  it('項目ごとの置換: チーム優勝のまま userId だけを宣言・解除できる', async () => {
    await handler.declareWinner({ team: 'success' })

    const withUser = await handler.declareWinner({ userId: 'c1' })
    expect(withUser.data.winner).toMatchObject({ team: 'success', userId: 'c1' })

    const userCleared = await handler.declareWinner({ userId: null })
    expect(userCleared.data.winner).toMatchObject({ team: 'success', userId: null })
  })

  it('両項目の解除 (null) で優勝状態全体がなくなる', async () => {
    await handler.declareWinner({ team: 'success', userId: 'c1' })

    const result = await handler.declareWinner({ team: null, userId: null })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.winner).toBeNull()
    expect(state.userStats.winner).toBeNull()
  })

  it('team / userId のどちらもないリクエストは 400', async () => {
    const result = await handler.declareWinner({})
    expect(result.code).toBe(HTTP.BAD_REQUEST)
  })

  it('load-user-stats / load-users は現在の優勝状態を含む', async () => {
    await handler.declareWinner({ team: 'success', userId: 'c1' })

    const loadedStats = await handler.loadUserStats()
    expect(loadedStats.code).toBe(HTTP.OK)
    expect(loadedStats.data.winner).toMatchObject({ team: 'success', userId: 'c1' })

    const loadedUsers = await handler.loadUsers()
    expect(loadedUsers.code).toBe(HTTP.OK)
    expect(loadedUsers.data.winner).toMatchObject({ team: 'success', userId: 'c1' })
  })

  it('load-user-stats はチーム自体の得点 (teamScores) を含む', async () => {
    await handler.updateTeamScores({ updates: [{ team: 'success', addScore: 30 }] })

    const loaded = await handler.loadUserStats()
    expect(loaded.code).toBe(HTTP.OK)
    expect(loaded.data.teamScores).toEqual({ success: 30 })
  })

  it('優勝のないときの応答の winner は null', async () => {
    const loaded = await handler.loadUserStats()
    expect(loaded.data.winner).toBeNull()
  })

  it('古い保存ファイル (winner なし) でも読めて、優勝は null', async () => {
    state.userStats = {
      revision: 2,
      baseRevision: 0,
      users: { u1: { rev: 2, updatedAt: 1, score: 7 } },
    }
    const loaded = await handler.loadUserStats()

    expect(loaded.code).toBe(HTTP.OK)
    expect(loaded.data.winner).toBeNull()

    const result = await handler.declareWinner({ team: 'success' })
    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.winner).toMatchObject({ team: 'success', userId: null })
  })
})

describe('userStatsHandler: 優勝とリセットの連動', () => {
  let handler: Handler

  beforeEach(async () => {
    vi.resetModules()
    state.userStats = null
    state.commentUsers = [{ userId: 'c1' }]
    handler = await import('./userStatsHandler')
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    await handler.declareWinner({ team: 'success', userId: 'c1' })
  })

  it('得点のリセット (score) で優勝は解除される', async () => {
    const result = await handler.resetUserStats({ targets: ['score'] })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.winner).toBeNull()
  })

  it('チーム所属のリセット (team) で優勝は解除される', async () => {
    const result = await handler.resetUserStats({ targets: ['team'] })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.winner).toBeNull()
  })

  it('タグのリセット (tags) では優勝は解除されない', async () => {
    const result = await handler.resetUserStats({ targets: ['tags'] })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.winner).toMatchObject({ team: 'success', userId: 'c1' })
  })

  it('得点の加算 (updateUserStats) では優勝は解除されない', async () => {
    const result = await handler.updateUserStats({ updates: [{ userId: 'u1', addScore: 5 }] })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.winner).toMatchObject({ team: 'success', userId: 'c1' })
  })

  it('コメント由来リストのクリア (resetUsers) では個人優勝だけ解除し、チーム優勝は残る', async () => {
    const result = await handler.resetUsers()

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.winner).toMatchObject({ team: 'success', userId: null })
  })
})
