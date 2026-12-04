// server/core/handlers/teamSettingsHandler.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP, FILE_NAME } from '@server/core/constants'

let stored: unknown = null
let exists = false

vi.mock('@server/core/services/fileSystemService', () => ({
  loadFile: async (_root: string | null, fileName: string) => {
    expect(fileName).toBe(FILE_NAME.teamSettings)
    if (!exists) throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return stored
  },
  saveFile: async (_root: string | null, fileName: string, content: string) => {
    expect(fileName).toBe(FILE_NAME.teamSettings)
    stored = JSON.parse(content)
    exists = true
  },
  moveFile: async () => undefined,
}))

const { loadTeamSettings, saveTeamSettings } = await import('./teamSettingsHandler')

describe('teamSettingsHandler', () => {
  beforeEach(() => {
    stored = null
    exists = false
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
  })

  it('未保存なら既定のチーム設定を返す', async () => {
    const result = await loadTeamSettings()
    expect(result.code).toBe(HTTP.OK)
    expect(result.data).toEqual({ teamCount: 8, teamNames: {} })
  })

  it('チーム数とチーム名を保存し、再取得できる', async () => {
    const settings = { teamCount: 4, teamNames: { error: '赤組', info: '青組' } }
    const saved = await saveTeamSettings(settings)
    expect(saved.code).toBe(HTTP.OK)
    expect(stored).toEqual(settings)

    const loaded = await loadTeamSettings()
    expect(loaded.code).toBe(HTTP.OK)
    expect(loaded.data).toEqual(settings)
  })

  it('不正なチーム数やチーム色を拒否する', async () => {
    expect((await saveTeamSettings({ teamCount: 1, teamNames: {} })).code).toBe(HTTP.BAD_REQUEST)
    expect((await saveTeamSettings({ teamCount: 4, teamNames: { red: '赤組' } })).code).toBe(HTTP.BAD_REQUEST)
    expect(exists).toBe(false)
  })
})
