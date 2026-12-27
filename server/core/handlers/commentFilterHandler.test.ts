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

  it('本文加工ルールを受け付ける', async () => {
    const result = await setRules({
      owner: 'madnessMountain',
      rules: [
        {
          when: { tagKey: 'madnessMountain', oneOf: ['九合目', '山頂'] },
          action: { type: 'erodeText', rate: 0.5, replacement: 'り' },
        },
        {
          when: { tagKey: 'madnessMountain', equals: '五合目' },
          action: { type: 'appendText', text: 'てけり', probability: 0.3 },
        },
      ],
    })
    expect(result.code).toBe(200)
    expect((result.data as { ruleCount: number }).ruleCount).toBe(2)
  })

  it('範囲外の確率・侵食率はエラーになる', async () => {
    const badRate = await setRules({
      owner: 'madnessMountain',
      rules: [
        {
          when: { tagKey: 'madnessMountain', equals: '山頂' },
          action: { type: 'erodeText', rate: 2, replacement: 'り' },
        },
      ],
    })
    expect(badRate.code).toBe(400)
    const badProbability = await setRules({
      owner: 'madnessMountain',
      rules: [
        {
          when: { tagKey: 'madnessMountain', equals: '五合目' },
          action: { type: 'appendText', text: 'てけり', probability: -1 },
        },
      ],
    })
    expect(badProbability.code).toBe(400)
  })
})
