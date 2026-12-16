// src/sdk/http/httpAvailability.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'

const env = vi.hoisted(() => ({ isFileProtocol: true }))
vi.mock('@/common/AppEnv', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  get isFileProtocol() {
    return env.isFileProtocol
  },
}))

import { api } from '@/sdk/client'
import { postComment, postSystemMessage } from '@/sdk/post/PostOneComme'
import { executeWordParty } from '@/sdk/post/PostWordParty'
import {
  HttpUnavailableError,
  reportHttpUnavailable,
  resetHttpUnavailableReports,
  setHttpAttemptOverride,
  setHttpUnavailableReporter,
} from './httpAvailability'

describe('HTTP が使えない環境(file://)', () => {
  const reporter = vi.fn()

  beforeEach(() => {
    env.isFileProtocol = true
    reporter.mockReset()
    resetHttpUnavailableReports()
    setHttpAttemptOverride(false)
    setHttpUnavailableReporter(reporter)
    vi.restoreAllMocks()
  })

  it('同じ機能の通知は1回だけ。機能が違えば別に通知する', () => {
    reportHttpUnavailable('A')
    reportHttpUnavailable('A')
    reportHttpUnavailable('B')
    expect(reporter.mock.calls.map(([f]) => f)).toEqual(['A', 'B'])
  })

  it('通知関数が例外を投げても、呼び出し側には影響しない', () => {
    reporter.mockImplementation(() => {
      throw new Error('x')
    })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(() => reportHttpUnavailable('A')).not.toThrow()
  })

  it('api は送信せずに HttpUnavailableError で失敗し、エラーログを出さない', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(api.get('/services')).rejects.toBeInstanceOf(HttpUnavailableError)
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('postComment は待たずに HttpUnavailableError で失敗する', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    await expect(postComment({} as never, 10)).rejects.toBeInstanceOf(HttpUnavailableError)
    expect(consoleError).not.toHaveBeenCalled()
  })

  it('postSystemMessage は例外にならず、使えないことを1回だけ伝える', async () => {
    await postSystemMessage('a', { username: 'error' })
    await postSystemMessage('b', { username: 'error' })
    expect(reporter).toHaveBeenCalledTimes(1)
  })

  it('WordParty は何も送らず、使えないことを伝える', async () => {
    const post = vi.spyOn(api, 'post')
    await executeWordParty({ wordPartyId: 'x', repeat: 3 })
    expect(post).not.toHaveBeenCalled()
    expect(reporter).toHaveBeenCalledWith('WordParty')
  })

  it('GeneratorView 経由の上書きが有効なら、file:// でも実際に POST を試みる', async () => {
    setHttpAttemptOverride(true)
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} })
    await postSystemMessage('a', { username: 'error' })
    expect(post).toHaveBeenCalledTimes(1)
    expect(reporter).not.toHaveBeenCalled()
  })

  it('通常の環境(file:// ではない)では、何も変わらず通知もしない', async () => {
    env.isFileProtocol = false
    const post = vi.spyOn(api, 'post').mockResolvedValue({ data: {} })
    await postSystemMessage('a', { username: 'error' })
    expect(post).toHaveBeenCalledTimes(1)
    expect(reporter).not.toHaveBeenCalled()
  })
})
