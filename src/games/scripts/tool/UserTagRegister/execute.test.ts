// src/games/scripts/tool/UserTagRegister/execute.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'

const mocks = vi.hoisted(() => ({
  updateUserStats: vi.fn(),
  isHttpUnavailable: vi.fn(),
}))

vi.mock('@/manager/services/userStatsApi', () => ({
  userStatsApi: { updateUserStats: mocks.updateUserStats },
}))
vi.mock('@/sdk/http/httpAvailability', () => ({
  isHttpUnavailable: mocks.isHttpUnavailable,
}))

import { ExecuteScript } from './execute'
import type { OmikenCommentType } from '@/types/OmikenComment'

const comment = (text: string): OmikenCommentType =>
  ({ userId: 'user-1', comment: text }) as OmikenCommentType

describe('UserTagRegister', () => {
  const script = new ExecuteScript()

  beforeEach(() => {
    mocks.updateUserStats.mockReset().mockResolvedValue({ revision: 1, updated: 1 })
    mocks.isHttpUnavailable.mockReturnValue(false)
  })

  it('固定値を key 単位で登録する', async () => {
    await script.run('key=都道府県&mode=fixed&value=静岡県', '', comment('登録'))
    expect(mocks.updateUserStats).toHaveBeenCalledWith([
      { userId: 'user-1', setTag: { key: '都道府県', value: '静岡県' } },
    ])
  })

  it('正規表現のキャプチャグループ1を登録する', async () => {
    await script.run('key=都道府県&mode=regex&pattern=都道府県：(.*)', '', comment('都道府県：群馬県'))
    expect(mocks.updateUserStats).toHaveBeenCalledWith([
      { userId: 'user-1', setTag: { key: '都道府県', value: '群馬県' } },
    ])
  })

  it('パターン不一致・空の抽出値では登録しない', async () => {
    await script.run('key=都道府県&mode=regex&pattern=都道府県：(.*)', '', comment('登録します'))
    await script.run('key=都道府県&mode=regex&pattern=都道府県：(.*)', '', comment('都道府県：'))
    expect(mocks.updateUserStats).not.toHaveBeenCalled()
  })

  it('不正な正規表現では登録しない', async () => {
    await script.run('key=都道府県&mode=regex&pattern=(', '', comment('都道府県：静岡県'))
    expect(mocks.updateUserStats).not.toHaveBeenCalled()
  })

  it('HTTP 不可・omiken 不在・userId 不在では登録しない', async () => {
    mocks.isHttpUnavailable.mockReturnValue(true)
    await script.run('key=role&value=member', '', comment('x'))
    mocks.isHttpUnavailable.mockReturnValue(false)
    await script.run('key=role&value=member', '')
    await script.run('key=role&value=member', '', { ...comment('x'), userId: '' })
    expect(mocks.updateUserStats).not.toHaveBeenCalled()
  })

  it('通信失敗を外へ出さない', async () => {
    mocks.updateUserStats.mockRejectedValueOnce(new Error('offline'))
    await expect(script.run('key=role&value=member', '', comment('x'))).resolves.toEqual({
      steps: [],
      rankingMessages: [],
    })
  })

  it('sampleRun で設定内容を確認できる', () => {
    expect(script.sampleRun('key=role&mode=fixed&value=member')).toContain('tags[role]')
  })
})
