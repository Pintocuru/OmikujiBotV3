// src/ui/bot/KujibikiPanel/composables/toKujibikiGameLog.test.ts
import { describe, it, expect } from 'vitest'
import { BotMessageSchema } from '@/types/generator'
import { toKujibikiGameLog } from './toKujibikiGameLog'

const message = (slots: Record<string, string>, user?: { userId: string; userName: string }) =>
  BotMessageSchema.parse({
    id: 'msg-1',
    uiKey: 'kujibikiPanel',
    timestamp: 1700000000000,
    ...(user ? { user } : {}),
    slots,
  })

describe('toKujibikiGameLog', () => {
  it('slots.score を score に、メイン文とサブを item に記録する', () => {
    const log = toKujibikiGameLog(
      message(
        {
          result: '大吉',
          detail: '今年は人との縁が運を開く年なり。',
          subResult: '願事',
          subDetail: '急がず進めば叶うべし',
          score: '8',
        },
        { userId: 'u1', userName: 'たろう' }
      )
    )
    expect(log).toMatchObject({
      id: 'msg-1',
      userId: 'u1',
      userName: 'たろう',
      score: 8,
      item: '【大吉】今年は人との縁が運を開く年なり。（願事：急がず進めば叶うべし）',
      createdAt: 1700000000000,
    })
  })

  it('score が未設定・不正値なら 0 で記録する', () => {
    const user = { userId: 'u1', userName: 'たろう' }
    const unset = toKujibikiGameLog(message({ result: '超大吉', detail: '本文' }, user))
    expect(unset?.score).toBe(0)
    expect(unset?.item).toBe('【超大吉】本文')
    expect(toKujibikiGameLog(message({ result: '吉', score: 'abc' }, user))?.score).toBe(0)
    expect(toKujibikiGameLog(message({ result: '吉', score: '' }, user))?.score).toBe(0)
  })

  it('user がいないメッセージは記録しない', () => {
    expect(toKujibikiGameLog(message({ result: '大吉', detail: '本文' }))).toBeNull()
  })
})
