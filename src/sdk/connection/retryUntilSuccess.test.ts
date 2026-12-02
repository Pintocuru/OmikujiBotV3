// src/sdk/connection/retryUntilSuccess.test.ts
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { retryUntilSuccess } from './retryUntilSuccess'

describe('retryUntilSuccess', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('成功するまで間隔を倍にして再試行し、成功したら止まる', async () => {
    const attempt = vi.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(false).mockResolvedValue(true)
    retryUntilSuccess(attempt, { initialMs: 1000, maxMs: 4000 })

    await vi.advanceTimersByTimeAsync(999)
    expect(attempt).toHaveBeenCalledTimes(0)
    await vi.advanceTimersByTimeAsync(1) // 1000ms
    expect(attempt).toHaveBeenCalledTimes(1)
    await vi.advanceTimersByTimeAsync(2000) // 次は 2000ms 後
    expect(attempt).toHaveBeenCalledTimes(2)
    await vi.advanceTimersByTimeAsync(4000) // 次は 4000ms 後(上限)
    expect(attempt).toHaveBeenCalledTimes(3)
    await vi.advanceTimersByTimeAsync(60000)
    expect(attempt).toHaveBeenCalledTimes(3)
  })

  it('例外は失敗として扱い、cancel すると止まる', async () => {
    const attempt = vi.fn().mockRejectedValue(new Error('x'))
    const cancel = retryUntilSuccess(attempt, { initialMs: 1000 })
    await vi.advanceTimersByTimeAsync(1000)
    expect(attempt).toHaveBeenCalledTimes(1)
    cancel()
    await vi.advanceTimersByTimeAsync(60000)
    expect(attempt).toHaveBeenCalledTimes(1)
  })
})
