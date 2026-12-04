// server/core/services/teamSettingsService.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { FILE_NAME } from '@server/core/constants'
import type { TeamSettingsType } from '@/types/api'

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
}))

let getTeamSettings: typeof import('./teamSettingsService').getTeamSettings
let saveTeamSettings: typeof import('./teamSettingsService').saveTeamSettings

describe('teamSettingsService', () => {
  beforeEach(async () => {
    stored = null
    exists = false
    vi.resetModules()
    const service = await import('./teamSettingsService')
    getTeamSettings = service.getTeamSettings
    saveTeamSettings = service.saveTeamSettings
  })

  it('未保存なら既定値を返す', async () => {
    await expect(getTeamSettings()).resolves.toEqual({ teamCount: 8, teamNames: {} })
  })

  it('チーム設定をファイルへ保存し、読み込める', async () => {
    const settings: TeamSettingsType = { teamCount: 3, teamNames: { success: '緑チーム' } }
    await saveTeamSettings(settings)
    expect(stored).toEqual(settings)
    const loaded = await getTeamSettings()
    expect(loaded).toEqual(settings)
    loaded.teamNames.success = '変更'
    await expect(getTeamSettings()).resolves.toEqual(settings)
  })

  it('既存ファイルの設定を読み込む', async () => {
    stored = { teamCount: 5, teamNames: { warning: '黄チーム' } }
    exists = true
    await expect(getTeamSettings()).resolves.toEqual(stored)
  })

  it('壊れた設定ファイルは読み込みエラーにする', async () => {
    stored = { teamCount: 9, teamNames: {} }
    exists = true
    await expect(getTeamSettings()).rejects.toThrow()
  })
})
