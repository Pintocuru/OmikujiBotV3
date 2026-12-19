// src/common/MockBot/previewPresets.test.ts
import { beforeEach, describe, expect, it } from 'vitest'
import {
  getPreviewMessageCount,
  pickPreviewMessage,
  previewMessageAt,
  resetPreviewCycleCounters,
} from './previewPresets'

describe('previewPresets', () => {
  beforeEach(() => resetPreviewCycleCounters())

  it('omikuji / greeting とも ja・en で 6件以上ある', () => {
    for (const theme of ['omikuji', 'greeting'] as const) {
      for (const locale of ['ja', 'en'] as const) {
        expect(getPreviewMessageCount(theme, locale)).toBeGreaterThanOrEqual(6)
      }
    }
  })

  it('cycle は呼ぶたびに順番に循環する', () => {
    const first = pickPreviewMessage('omikuji', 'ja')
    const second = pickPreviewMessage('omikuji', 'ja')
    expect(first.slots?.result).toBe(previewMessageAt('omikuji', 'ja', 0).slots?.result)
    expect(second.slots?.result).toBe(previewMessageAt('omikuji', 'ja', 1).slots?.result)
  })

  it('omikuji は slots に result・detail を持つ', () => {
    const preset = previewMessageAt('omikuji', 'ja', 0)
    expect(typeof preset.slots?.result).toBe('string')
    expect(typeof preset.slots?.detail).toBe('string')
  })

  it('custom があればそちらを優先する', () => {
    expect(pickPreviewMessage('greeting', 'ja', { custom: ['カスタム投稿'] }).text).toBe('カスタム投稿')
  })

  it('random でも ja のプリセットのどれかを返す', () => {
    const texts = Array.from(
      { length: getPreviewMessageCount('greeting', 'ja') },
      (_, index) => previewMessageAt('greeting', 'ja', index).text
    )
    expect(texts).toContain(pickPreviewMessage('greeting', 'ja', { mode: 'random' }).text)
  })
})
