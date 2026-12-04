// server/core/handlers/teamSettingsHandler.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'

const state = { settings: null as unknown, failLoad: false }
const service = {
  getTeamSettings: async () => {
    if (state.failLoad) throw new Error('read failed')
    return state.settings ?? { teamCount: 8, teamNames: {} }
  },
  saveTeamSettings: async (settings: unknown) => {
    state.settings = settings
  },
}

vi.mock('@server/core/services/teamSettingsService', () => service)

const { loadTeamSettings, saveTeamSettings } = await import('./teamSettingsHandler')

describe('teamSettingsHandler', () => {
  beforeEach(() => {
    state.settings = null
    state.failLoad = false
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
    expect(state.settings).toEqual(settings)

    const loaded = await loadTeamSettings()
    expect(loaded.code).toBe(HTTP.OK)
    expect(loaded.data).toEqual(settings)
  })

  it('チーム数 1 (1チームだけ使う) も保存できる', async () => {
    const saved = await saveTeamSettings({ teamCount: 1, teamNames: {} })
    expect(saved.code).toBe(HTTP.OK)
    expect(state.settings).toEqual({ teamCount: 1, teamNames: {} })
  })

  it('不正なチーム数やチーム色を拒否する', async () => {
    expect((await saveTeamSettings({ teamCount: 9, teamNames: {} })).code).toBe(HTTP.BAD_REQUEST)
    expect((await saveTeamSettings({ teamCount: 4, teamNames: { red: '赤組' } })).code).toBe(HTTP.BAD_REQUEST)
    expect(state.settings).toBeNull()
  })

  it('読み込みエラーは 500 として返す', async () => {
    state.failLoad = true
    expect((await loadTeamSettings()).code).toBe(HTTP.INTERNAL_ERROR)
  })
})
