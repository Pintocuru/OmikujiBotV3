// server/core/handlers/userStatsHandler.resetUsers.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'

const mock = vi.hoisted(() => ({ file: null as any, failSave: false }))

vi.mock('@server/core/services/fileSystemService', () => ({
  loadFile: async () => structuredClone(mock.file),
  saveFile: async (_root: string | null, _name: string, content: string) => {
    if (mock.failSave) throw new Error('disk full')
    mock.file = JSON.parse(content)
  },
  moveFile: async () => undefined,
}))
vi.mock('@server/core/services/userListService', () => ({
  getCommentUsers: () => [],
  resetCommentUsers: () => undefined,
  seedCommentUsers: () => undefined,
}))
vi.mock('@server/core/services/streamActivityService', () => ({ getStreamActivity: () => new Map() }))

describe('userStatsHandler: resetUsers', () => {
  beforeEach(() => {
    vi.resetModules()
    mock.failSave = false
    mock.file = { revision: 1, baseRevision: 0, users: {}, winner: { team: null, userId: 'u1', declaredAt: 1 } }
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('個人優勝だけの状態は、優勝状態ごとなくす', async () => {
    const { resetUsers } = await import('./userStatsHandler')
    expect((await resetUsers()).code).toBe(HTTP.OK)
    expect(mock.file.winner).toBeNull()
  })

  it('保存に失敗したら 500 を返す', async () => {
    mock.failSave = true
    const { resetUsers } = await import('./userStatsHandler')
    expect((await resetUsers()).code).toBe(HTTP.INTERNAL_ERROR)
  })
})
