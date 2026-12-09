// src/common/formatDuration.test.ts
import { describe, expect, it } from 'vitest'
import { formatDuration } from './formatDuration'

describe('formatDuration', () => {
  it('日本語でタイマー間隔を短い単位表記にする', () => {
    expect([30, 60, 120, 180, 300, 600, 900, 1800, 3600].map((seconds) => formatDuration(seconds, 'ja'))).toEqual([
      '30秒', '1分', '2分', '3分', '5分', '10分', '15分', '30分', '1時間',
    ])
  })
})
