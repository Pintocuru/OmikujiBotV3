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
  it('運勢を score に、メイン文とサブを item に記録する', () => {
    const log = toKujibikiGameLog(
      message(
        { slot0: '大吉', slot1: '今年は人との縁が運を開く年なり。', slot2: '願事', slot3: '急がず進めば叶うべし' },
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

  it('未知の運勢は score 0 で記録する', () => {
    const log = toKujibikiGameLog(message({ slot0: '超大吉', slot1: '本文' }, { userId: 'u1', userName: 'たろう' }))
    expect(log?.score).toBe(0)
    expect(log?.item).toBe('【超大吉】本文')
  })

  it('user がいないメッセージは記録しない', () => {
    expect(toKujibikiGameLog(message({ slot0: '大吉', slot1: '本文' }))).toBeNull()
  })
})
