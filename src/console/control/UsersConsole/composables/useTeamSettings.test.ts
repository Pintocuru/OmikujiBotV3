// src/console/control/UsersConsole/composables/useTeamSettings.test.ts
// useTeamSettings はモジュール内に状態を持つので、テストごとにモジュールを読み込み直す
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { TeamSettingsType } from '@/types/api'

const loadTeamSettings = vi.fn<() => Promise<TeamSettingsType>>()
const saveTeamSettings = vi.fn<(settings: TeamSettingsType) => Promise<void>>()

const setup = async () => {
  vi.resetModules()
  vi.doMock('@/manager/services/teamSettingsApi', () => ({ teamSettingsApi: { loadTeamSettings, saveTeamSettings } }))
  const { useTeamSettings } = await import('./useTeamSettings')
  return useTeamSettings()
}

beforeEach(() => {
  loadTeamSettings.mockReset()
  saveTeamSettings.mockReset()
  saveTeamSettings.mockResolvedValue(undefined)
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

describe('読み込み', () => {
  it('読み込みが終わるまでチームは空で、終わるとサーバーのチーム数になる', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 3, teamNames: { error: '赤組' } })
    const settings = await setup()

    expect(settings.ready.value).toBe(false)
    expect(settings.teams.value).toEqual([])

    await vi.waitFor(() => expect(settings.ready.value).toBe(true))
    expect(settings.teams.value).toHaveLength(3)
    expect(settings.teamLabel('error')).toBe('赤組')
    expect(settings.teamLabel('info')).toBe('チーム2')
  })

  it('読み込みに失敗しても ready になり、既定のチーム数で画面を出す', async () => {
    loadTeamSettings.mockRejectedValue(new Error('offline'))
    const settings = await setup()

    await vi.waitFor(() => expect(settings.ready.value).toBe(true))
    expect(settings.teams.value).toHaveLength(8)
  })
})

describe('saveSettings', () => {
  it('チーム数とチーム名を、1回の保存で送る', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 2, teamNames: { info: '青組' } })
    const settings = await setup()

    const error = await settings.saveSettings({ teamCount: 4, names: { error: ' 赤組 ', warning: '' } })

    expect(error).toBeNull()
    expect(saveTeamSettings).toHaveBeenCalledTimes(1)
    // 空欄は初期の名前に戻し、next に無いチーム (info) の名前は残す
    expect(saveTeamSettings).toHaveBeenCalledWith({ teamCount: 4, teamNames: { error: '赤組', info: '青組' } })
    expect(settings.teamCount.value).toBe(4)
  })

  it('保存に失敗したら、元の設定に戻してメッセージを返す', async () => {
    loadTeamSettings.mockResolvedValue({ teamCount: 2, teamNames: { error: '赤組' } })
    saveTeamSettings.mockRejectedValue(new Error('保存できません'))
    const settings = await setup()

    const error = await settings.saveSettings({ teamCount: 5, names: { error: '別の名前' } })

    expect(error).toBe('保存できません')
    expect(settings.teamCount.value).toBe(2)
    expect(settings.teamLabel('error')).toBe('赤組')
  })

  it('設定を読み込めていないときは、保存せずにメッセージを返す (サーバーの設定を既定値で上書きしない)', async () => {
    loadTeamSettings.mockRejectedValue(new Error('offline'))
    const settings = await setup()

    const error = await settings.saveSettings({ teamCount: 3, names: {} })

    expect(error).toBe('offline')
    expect(saveTeamSettings).not.toHaveBeenCalled()
  })

  it('読み込みに失敗したあとでも、次の保存で読み込み直してから保存する', async () => {
    loadTeamSettings.mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ teamCount: 2, teamNames: {} })
    const settings = await setup()
    await vi.waitFor(() => expect(settings.ready.value).toBe(true))

    const error = await settings.saveSettings({ teamCount: 3, names: {} })

    expect(error).toBeNull()
    expect(loadTeamSettings).toHaveBeenCalledTimes(2)
    expect(saveTeamSettings).toHaveBeenCalledWith({ teamCount: 3, teamNames: {} })
  })
})
