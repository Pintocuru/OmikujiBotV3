// server/core/services/streamActivityDemo.test.ts
import { describe, expect, it } from 'vitest'
import { StreamIdSchema, type UserStatsRecord } from '@/types/api'
import { buildDemoStreamActivities } from './streamActivityDemo'

const users = Array.from({ length: 30 }, (_, i) => ({
  userId: `u${i}`,
  userName: `ユーザー${i}`,
  profileImage: '',
  tc: i * 10,
})) as UserStatsRecord[]

describe('buildDemoStreamActivities', () => {
  const frames = buildDemoStreamActivities(new Date(2026, 11, 10, 12, 0), users, () => 0.5)

  it('日付の違う複数の枠を作り、枠 ID は正しい形', () => {
    expect(frames.length).toBeGreaterThan(1)
    const ids = frames.map((f) => f.streamId)
    expect(new Set(ids).size).toBe(ids.length)
    for (const id of ids) expect(StreamIdSchema.safeParse(id).success).toBe(true)
  })

  it('各枠のユーザーは名前つきで、no は tc を超えない', () => {
    for (const frame of frames) {
      expect(frame.users.size).toBeGreaterThan(0)
      for (const activity of frame.users.values()) {
        expect(activity.no).toBeGreaterThan(0)
        expect(activity.tc).toBeGreaterThanOrEqual(activity.no)
      }
    }
  })

  it('いちばん古い枠の先頭ユーザーだけ、名前が空 (名前を保存する前のファイルの確認用)', () => {
    const emptyNames = frames.flatMap((f) => [...f.users.values()].filter((a) => a.userName === ''))
    expect(emptyNames).toHaveLength(1)
    expect(frames.at(-1)?.users.get('u0')?.userName).toBe('')
  })
})
