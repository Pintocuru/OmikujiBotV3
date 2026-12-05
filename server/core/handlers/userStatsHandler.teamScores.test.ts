// server/core/handlers/userStatsHandler.teamScores.test.ts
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

describe('userStatsHandler: チーム得点とバッジの差分', () => {
  let handler: Handler

  beforeEach(async () => {
    vi.resetModules()
    state.userStats = null
    handler = await import('./userStatsHandler')
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('チーム得点を加算・上書きし、0 になったチームは持たない', async () => {
    await handler.updateTeamScores({ updates: [{ team: 'primary', addScore: 5 }] })
    await handler.updateTeamScores({
      updates: [
        { team: 'primary', addScore: -2 },
        { team: 'info', set: 7 },
      ],
    })
    const result = await handler.updateTeamScores({ updates: [{ team: 'info', addScore: -7 }] })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.teamScores).toEqual({ primary: 3 })
    expect(state.userStats.teamScores).toEqual({ primary: 3 })
  })

  it('チーム得点は load-users で返り、teamScore を選んだときだけ 0 に戻る', async () => {
    await handler.updateTeamScores({ updates: [{ team: 'accent', addScore: 4 }] })
    expect((await handler.loadUsers()).data.teamScores).toEqual({ accent: 4 })

    await handler.resetUserStats({ targets: ['team'] })
    expect((await handler.loadUsers()).data.teamScores).toEqual({ accent: 4 })

    await handler.resetUserStats({ targets: ['score'] })
    expect((await handler.loadUsers()).data.teamScores).toEqual({ accent: 4 })

    await handler.resetUserStats({ targets: ['teamScore'] })
    expect((await handler.loadUsers()).data.teamScores).toEqual({})
  })

  it('不正なリセット対象を拒否する', async () => {
    expect((await handler.resetUserStats({ targets: [] })).code).toBe(HTTP.BAD_REQUEST)
    expect((await handler.resetUserStats({ targets: ['team', 'team'] })).code).toBe(HTTP.BAD_REQUEST)
    expect((await handler.resetUserStats({ targets: ['order'] })).code).toBe(HTTP.BAD_REQUEST)
    expect((await handler.resetUserStats({ scope: 'score' })).code).toBe(HTTP.BAD_REQUEST)
    expect(state.userStats).toBeNull()
  })

  it('不正なチーム得点の更新を拒否する', async () => {
    expect((await handler.updateTeamScores({ updates: [{ team: 'red', addScore: 1 }] })).code).toBe(HTTP.BAD_REQUEST)
    expect((await handler.updateTeamScores({ updates: [{ team: 'primary' }] })).code).toBe(HTTP.BAD_REQUEST)
    expect((await handler.updateTeamScores({ updates: [] })).code).toBe(HTTP.BAD_REQUEST)
    expect(state.userStats).toBeNull()
  })

  it('チーム得点のない古い保存ファイルも読み込める', async () => {
    state.userStats = { revision: 3, baseRevision: 0, users: {} }
    expect((await handler.loadUsers()).data.teamScores).toEqual({})
  })

  it('バッジは追加・削除の差分で更新でき、同時に付与されたバッジを消さない', async () => {
    const a = { url: 'a', label: 'A' }
    const b = { url: 'b', label: 'B' }
    const c = { url: 'c', label: 'C' }
    await handler.updateUserStats({ updates: [{ userId: 'u1', addBadges: [a, b] }] })
    // 画面を開いている間に Generator が c を付与した、という状況で、画面は a を外して title だけを送る
    await handler.updateUserStats({ updates: [{ userId: 'u1', addBadges: [c] }] })
    const result = await handler.updateUserStats({
      updates: [{ userId: 'u1', set: { title: '二つ名' }, removeBadges: [a] }],
    })

    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.badges).toEqual([b, c])
    expect(state.userStats.users.u1.title).toBe('二つ名')
  })

  it('removeBadges だけの更新も受け付ける', async () => {
    await handler.updateUserStats({ updates: [{ userId: 'u1', addBadges: [{ url: 'a', label: 'A' }] }] })
    const result = await handler.updateUserStats({
      updates: [{ userId: 'u1', removeBadges: [{ url: 'a', label: 'A' }] }],
    })
    expect(result.code).toBe(HTTP.OK)
    expect(state.userStats.users.u1.badges).toEqual([])
  })
})
