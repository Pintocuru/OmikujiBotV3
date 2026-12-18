// server/core/router.test.ts
// ルーターの配線漏れ (アクション定義はあるのに case がなく 404 になる) を防ぐ確認。
// ハンドラ単体テストでは routeRequest を通らないため、配線漏れは検出できない。
import { readFileSync } from 'node:fs'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'
import { API_ACTION } from '@server/api/actions'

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
  listFiles: async () => [],
  deleteFile: async () => undefined,
  fileExists: async () => false,
}))
vi.mock('@server/core/services/userListService', () => ({
  getCommentUsers: () => state.commentUsers,
  resetCommentUsers: () => undefined,
  seedCommentUsers: () => undefined,
}))
vi.mock('@server/core/services/streamActivityService', () => ({ getStreamActivity: () => new Map() }))

describe('router: アクション配線の完全性', () => {
  it('API_ACTION の全アクションに router の case がある', () => {
    const source = readFileSync(new URL('./router.ts', import.meta.url), 'utf8')
    const missing = Object.keys(API_ACTION).filter((key) => !source.includes(`case API_ACTION.${key}.action:`))
    expect(missing).toEqual([])
  })
})

describe('router: declare-winner の経路', () => {
  beforeEach(() => {
    vi.resetModules()
    state.userStats = null
    state.commentUsers = [{ userId: 'c1' }]
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('POST declare-winner が 404 にならず、優勝状態が保存される', async () => {
    const { routeRequest } = await import('./router')
    const result = await routeRequest(
      { method: 'POST', action: API_ACTION.declareWinner.action, params: {}, body: { team: 'success' } },
      { omikujiOutputDir: '' }
    )

    expect(result.code).toBe(HTTP.OK)
    expect(result.data.winner).toMatchObject({ team: 'success', userId: null })
    expect(state.userStats.winner).toMatchObject({ team: 'success', userId: null })
    // router の動的 import が重く、全テスト並行実行時は 5 秒を超えることがある
  }, 15000)

  it('存在しないアクションは 404 のまま', async () => {
    const { routeRequest } = await import('./router')
    const result = await routeRequest(
      { method: 'POST', action: 'no-such-action', params: {}, body: {} },
      { omikujiOutputDir: '' }
    )

    expect(result.code).toBe(HTTP.NOT_FOUND)
  })
})
