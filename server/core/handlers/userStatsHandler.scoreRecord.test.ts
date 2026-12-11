// server/core/handlers/userStatsHandler.scoreRecord.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'

const state = vi.hoisted(() => ({
  userStats: null as any,
  failRecord: false,
  failUserStatsSave: false,
  rollbackCount: 0,
  savedUserStats: null as any,
  saveUserStats: vi.fn(),
}))

vi.mock('@server/core/services/fileSystemService', () => ({
  loadFile: async (_root: string | null, name: string) => {
    if (name !== 'userStats.json' || state.userStats === null)
      throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return JSON.parse(JSON.stringify(state.userStats))
  },
  saveFile: async (_root: string | null, name: string, content: string) => {
    if (name === 'userStats.json') {
      if (state.failUserStatsSave) throw new Error('user stats storage failed')
      state.saveUserStats()
      state.savedUserStats = JSON.parse(content)
      state.userStats = state.savedUserStats
    }
  },
  moveFile: async () => undefined,
}))

vi.mock('@server/core/services/userListService', () => ({
  getCommentUsers: () => [
    {
      userId: 'u1',
      userName: 'たろう',
      profileImage: 'https://example.com/user.png',
      timestamp: 1,
      tc: 10,
      no: 0,
      isSyoken: false,
      giftPrice: 0,
      lastVisit: 1,
      platformBadges: [],
      platformAccessLevel: 'basic',
    },
  ],
  resetCommentUsers: () => undefined,
  seedCommentUsers: () => undefined,
}))

vi.mock('@server/core/services/streamActivityService', () => ({
  getStreamActivity: () => new Map(),
}))

vi.mock('@server/core/services/teamSettingsService', () => ({
  getTeamSettings: async () => ({ teamCount: 2, teamNames: { primary: '紅組' } }),
}))

vi.mock('@server/core/services/scoreRecordService', () => ({
  appendScoreRecord: async (input: any) => {
    if (state.failRecord) throw new Error('record storage failed')
    return {
      record: { ...input, number: 1 },
      previous: { nextNumber: 1, records: [] },
    }
  },
  rollbackScoreRecords: async () => {
    state.rollbackCount += 1
  },
}))

const initialStats = {
  revision: 4,
  baseRevision: 0,
  users: {
    u1: {
      rev: 4,
      updatedAt: 1,
      score: 45,
      team: 'primary',
      pinned: true, // 廃止した旧フィールド (保存済みファイルに残っていても読める)
      order: 2, // 同上
      tags: { role: '常連' },
      title: '常連さん',
      badges: [],
    },
    'manual:1': { rev: 4, updatedAt: 1, isManual: true, userName: '手動さん', team: null },
    // 名簿にいない (「ユーザーを空にする」のあと) が、得点がある人
    gone: { rev: 4, updatedAt: 1, score: 8, team: 'info' },
  },
  teamScores: { primary: 12, info: 0 },
}

describe('userStatsHandler.saveScoreRecord', () => {
  let saveScoreRecord: (body: unknown) => Promise<any>

  beforeEach(async () => {
    vi.resetModules()
    state.userStats = JSON.parse(JSON.stringify(initialStats))
    state.savedUserStats = null
    state.failRecord = false
    state.failUserStatsSave = false
    state.rollbackCount = 0
    state.saveUserStats.mockClear()
    ;({ saveScoreRecord } = await import('./userStatsHandler'))
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('記録に得点・チーム名を固定し、得点だけをリセットする', async () => {
    const result = await saveScoreRecord({ title: '第1回', description: '概要' })

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.record.users).toEqual([
      {
        userId: 'u1',
        userName: 'たろう',
        profileImage: 'https://example.com/user.png',
        score: 45,
        team: 'primary',
      },
      // 得点もチームもない手動ユーザーは記録しない。名簿にいない人は、得点があれば記録する
      { userId: 'gone', userName: '', profileImage: '', score: 8, team: 'info' },
    ])
    expect(result.data.record.teamScores).toEqual({ primary: 12 })
    expect(result.data.record.teamNames.primary).toBe('紅組')
    expect(state.savedUserStats.users.u1).toMatchObject({
      team: 'primary',
      tags: { role: '常連' },
      title: '常連さん',
      badges: [],
      rev: 5,
    })
    expect(state.savedUserStats.users.u1).not.toHaveProperty('score')
    expect(state.savedUserStats.users.u1).not.toHaveProperty('pinned') // 旧フィールドは保存し直しで落ちる
    expect(state.savedUserStats.users.u1).not.toHaveProperty('order')
    expect(state.savedUserStats.users.gone).not.toHaveProperty('score')
    expect(state.savedUserStats.teamScores).toEqual({}) // チーム自体の得点もリセットされる
  })

  it('記録対象がなければ空の記録を作らず、リセットもしない', async () => {
    state.userStats = {
      revision: 4,
      baseRevision: 0,
      users: { u1: { rev: 4, updatedAt: 1, score: 0, team: null, tags: {}, title: '', badges: [] } },
      teamScores: {},
    }

    const result = await saveScoreRecord({ title: '第1回', description: '' })

    expect(result.code).toBe(HTTP.BAD_REQUEST)
    expect(state.saveUserStats).not.toHaveBeenCalled()
    expect(state.savedUserStats).toBeNull()
  })

  it('記録保存に失敗した場合は UserStats を保存・リセットしない', async () => {
    state.failRecord = true

    const result = await saveScoreRecord({ title: '', description: '' })

    expect(result.code).toBe(HTTP.INTERNAL_ERROR)
    expect(state.saveUserStats).not.toHaveBeenCalled()
    expect(state.userStats).toEqual(initialStats)
  })

  it('UserStats の保存に失敗した場合は記録をロールバックする', async () => {
    state.failUserStatsSave = true

    const result = await saveScoreRecord({ title: '第1回', description: '' })

    expect(result.code).toBe(HTTP.INTERNAL_ERROR)
    expect(state.rollbackCount).toBe(1)
    expect(state.userStats).toEqual(initialStats)
  })
})
