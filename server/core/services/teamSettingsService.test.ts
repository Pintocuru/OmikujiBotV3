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

const { getTeamSettings, saveTeamSettings } = await import('./teamSettingsService')

describe('teamSettingsService', () => {
  beforeEach(() => {
    stored = null
    exists = false
  })

  it('未保存なら既定値を返す', async () => {
    await expect(getTeamSettings()).resolves.toEqual({ teamCount: 8, teamNames: {} })
  })

  it('チーム設定をファイルへ保存し、読み込める', async () => {
    const settings: TeamSettingsType = { teamCount: 3, teamNames: { success: '緑チーム' } }
    await saveTeamSettings(settings)
    expect(stored).toEqual(settings)
    await expect(getTeamSettings()).resolves.toEqual(settings)
  })

  it('取得した設定を変更しても、キャッシュの内容は変わらない', async () => {
    const settings = await getTeamSettings()
    settings.teamNames.success = '変更'
    await expect(getTeamSettings()).resolves.toEqual({ teamCount: 8, teamNames: {} })
  })
})
