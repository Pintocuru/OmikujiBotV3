// src/generator/stores/StreamStats/StatsRecorder.test.ts
import { describe, expect, it } from 'vitest'
import { StatsRecorder, isBeforeStreamStart, streamStartMsOf } from './StatsRecorder'
import type { NormalizedMeta } from '@/types/generator'
import type { OmikenCommentType } from '@/types/OmikenComment'

const START = 1_800_000_000_000
const live: NormalizedMeta = { isLive: true, startTime: START, upVote: 0, viewer: 0, follower: 0 }
const comment = (userId: string, offset: number) => ({ userId, timestamp: START + offset }) as OmikenCommentType
/** フリーチャットを模した、開始前の履歴 500 件 */
const history = Array.from({ length: 500 }, (_, i) => comment(`old${i}`, -1 - i))

const setup = (initial: NormalizedMeta | null) => {
  const users = new Set<string>()
  const state = { meta: initial }
  const recorder = new StatsRecorder({
    getMeta: () => state.meta,
    record: (o) => users.add(o.userId),
    reset: () => users.clear(),
  })
  return { users, state, recorder }
}

describe('StatsRecorder', () => {
  it('開始前の履歴は数えず、開始以降は数える', () => {
    const { users, recorder } = setup(live)
    for (const o of [...history, comment('a', 0), comment('b', 10)]) recorder.record(o)
    expect([...users]).toEqual(['a', 'b'])
  })

  it('meta より先に履歴が届いても、開始前の人は残らない', () => {
    const { users, state, recorder } = setup(null)
    for (const o of [...history, comment('a', 1)]) recorder.record(o)
    state.meta = live
    recorder.sync()
    expect([...users]).toEqual(['a'])
  })

  it('配信開始の切り替えでも、開始以降の受け取り済みは残る', () => {
    const { users, state, recorder } = setup({ ...live, isLive: false })
    recorder.record(comment('old', -1))
    recorder.record(comment('a', 1))
    state.meta = live
    recorder.restart()
    expect([...users]).toEqual(['a'])
  })

  it('配信外は、startTime が残っていても弾かない', () => {
    const { users, recorder } = setup({ ...live, isLive: false })
    recorder.record(comment('a', -1))
    expect(users.size).toBe(1)
  })

  it('秒の startTime を ms にそろえる', () => {
    expect(streamStartMsOf({ ...live, startTime: START / 1000 })).toBe(START)
    expect(isBeforeStreamStart(START - 1, START)).toBe(true)
    expect(isBeforeStreamStart(START, START)).toBe(false)
  })
})
