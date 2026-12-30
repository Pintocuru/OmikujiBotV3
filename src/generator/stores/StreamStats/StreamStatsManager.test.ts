// src/generator/stores/StreamStats/StreamStatsManager.test.ts
import { describe, expect, it } from 'vitest'
import { StreamStatsManager } from './StreamStatsManager'
import type { OmikenCommentType } from '@/types/OmikenComment'

const comment = (userId: string, tc: number, lc: number) =>
  ({ userId, giftPrice: 0, meta: { tc, lc } }) as OmikenCommentType

describe('StreamStatsManager', () => {
  it('回数の meta が無いコメント (ジュエル等) で liveComments を 0 に上書きしない', () => {
    const manager = new StreamStatsManager()
    manager.record(comment('a', 5, 10))
    manager.record(comment('a', 0, 0))
    expect(manager.getStats().liveComments).toBe(11)
  })

  it('初見で tc が無いときは、観測した 1 件として数える', () => {
    const manager = new StreamStatsManager()
    manager.record(comment('a', 0, 0))
    expect(manager.getStats()).toMatchObject({ liveComments: 1, totalComments: 1 })
  })
})
