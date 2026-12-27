// server/core/handlers/commentFilterHandler.test.ts
import { beforeEach, describe, expect, it } from 'vitest'
import { clearCommentFilters } from '@server/core/commentFilters'
import { setRules } from './commentFilterHandler'

beforeEach(() => {
  clearCommentFilters()
})

describe('setRules', () => {
  it('正しいルールを受け付け、失効時刻を返す', async () => {
    const result = await setRules({
      owner: 'contestRank',
      rules: [{ when: { tagKey: 'contestRank', equals: '映す価値なし' }, action: { type: 'hide' } }],
    })
    expect(result.code).toBe(200)
    {
      const data = result.data as { owner: string; ruleCount: number; expiresAt: number | null }
      expect(data.owner).toBe('contestRank')
      expect(data.ruleCount).toBe(1)
      expect(data.expiresAt).toBeGreaterThan(Date.now())
    }
  })

  it('空のルールは解除として受け付け、expiresAt は null', async () => {
    const result = await setRules({ owner: 'contestRank', rules: [] })
    expect(result.code).toBe(200)
    expect((result.data as { expiresAt: number | null }).expiresAt).toBeNull()
  })

  it('不正な動作はエラーになる (静かに捨てない)', async () => {
    const result = await setRules({
      owner: 'contestRank',
      rules: [{ when: { tagKey: 'contestRank', equals: '三流' }, action: { type: 'explode' } }],
    })
    expect(result.code).toBe(400)
  })

  it('owner が無いとエラーになる', async () => {
    const result = await setRules({ rules: [] })
    expect(result.code).toBe(400)
  })
})
