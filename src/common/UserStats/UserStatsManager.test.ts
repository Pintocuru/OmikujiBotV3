// src/common/UserStats/UserStatsManager.test.ts
import { describe, expect, it } from 'vitest'
import { OmikenCommentSchema } from '@/types/OmikenComment'
import { UserStatsEntrySchema } from '@/types/api'
import { LAST_COMMENT_MAX_LENGTH, UserStatsManager } from './UserStatsManager'

const comment = (timestamp: number, label: string, accessLevel: 'member' | 'moderator') =>
  OmikenCommentSchema.parse({
    id: `comment-${timestamp}`,
    userId: 'user-1',
    userName: 'User',
    timestamp,
    profileImage: '',
    accessLevel,
    platformBadges: [{ url: `https://example.com/${label}.png`, label }],
    comment: 'hello',
    meta: { no: timestamp, tc: timestamp, lc: timestamp },
  })

describe('UserStatsManager lastComment', () => {
  it('keeps the latest comment text, truncated to 500 characters', () => {
    const manager = new UserStatsManager()
    const longText = 'あ'.repeat(600)
    const parsed = comment(1, 'メンバー1年目', 'member')
    const latest = manager.recordComment({ ...parsed, comment: longText })

    expect(latest.lastComment).toBe('あ'.repeat(500))
  })

  it('does not throw when the comment text is missing', () => {
    const manager = new UserStatsManager()
    const parsed = comment(1, 'メンバー1年目', 'member')
    const broken = { ...parsed, comment: undefined } as unknown as typeof parsed

    expect(() => manager.recordComment(broken)).not.toThrow()
    expect(manager.get('user-1')?.lastComment).toBe('')
  })
})

describe('UserStatsManager comment counts', () => {
  const withMeta = (id: string, tc: number, no: number, giftPrice = 0) => {
    const parsed = comment(1, 'メンバー1年目', 'member')
    return { ...parsed, id, giftPrice, meta: { ...parsed.meta, tc, no } }
  }

  it('counts tc and no by itself when meta has no counts, without overwriting with 0', () => {
    const manager = new UserStatsManager()
    manager.recordComment(withMeta('c1', 0, 0))
    const latest = manager.recordComment(withMeta('c2', 0, 0))

    expect(latest.tc).toBe(2)
    expect(latest.no).toBe(2)
    // 回数の出所が不明な経路では、観測初回の戻りユーザーを初見と誤らない
    expect(latest.isSyoken).toBe(false)
  })

  it('uses meta counts when present and marks the first-ever comment as syoken', () => {
    const manager = new UserStatsManager()
    const first = manager.recordComment(withMeta('c1', 1, 1))
    expect(first.isSyoken).toBe(true)

    const returning = new UserStatsManager()
    const observed = returning.recordComment(withMeta('c1', 42, 1))
    expect(observed.tc).toBe(42)
    expect(observed.isSyoken).toBe(false)
  })

  it('does not count a resent comment twice, including gift price', () => {
    const manager = new UserStatsManager()
    manager.recordComment(withMeta('c1', 0, 0, 300))
    const latest = manager.recordComment(withMeta('c1', 0, 0, 300))

    expect(latest.tc).toBe(1)
    expect(latest.giftPrice).toBe(300)
    expect(manager.hasRecordedComment('c1')).toBe(true)
  })
})

describe('UserStatsManager platform badges', () => {
  it('replaces platform badges and access level with the latest comment', () => {
    const manager = new UserStatsManager()
    manager.recordComment(comment(1, 'メンバー1年目', 'member'))
    const latest = manager.recordComment(comment(2, 'メンバー2年目', 'moderator'))

    expect(latest.platformBadges).toEqual([{ url: 'https://example.com/メンバー2年目.png', label: 'メンバー2年目' }])
    expect(latest.platformAccessLevel).toBe('moderator')
  })
})

describe('UserStatsManager change notifications', () => {
  const entry = (userId: string, tc = 1) =>
    UserStatsEntrySchema.parse({ userId, userName: userId, tc, lastVisit: 0 })

  it('notifies onUpdate for upsert and update, and onRemove for remove and reset', () => {
    const manager = new UserStatsManager()
    const updated: string[] = []
    const removed: string[] = []
    manager.onUpdate((r) => updated.push(`${r.userId}:${r.tc}`))
    manager.onRemove((id) => removed.push(id))

    manager.upsert(entry('a'))
    manager.upsert(entry('b'))
    manager.update('a', { tc: 5 })
    manager.update('missing', { tc: 9 }) // 無いユーザーは通知しない
    manager.remove('b')
    manager.remove('b') // 既に無いので通知しない
    manager.reset()

    expect(updated).toEqual(['a:1', 'b:1', 'a:5'])
    expect(removed).toEqual(['b', 'a'])
    expect(manager.getUniqueCount()).toBe(0)
  })

  it('does not let update change userId (the key)', () => {
    const manager = new UserStatsManager()
    manager.upsert(entry('a'))
    const updated = manager.update('a', { userId: 'other' } as never)

    expect(updated?.userId).toBe('a')
    expect(manager.get('other')).toBeNull()
  })

  it('unsubscribes with the returned function', () => {
    const manager = new UserStatsManager()
    const seen: string[] = []
    const off = manager.onUpdate((r) => seen.push(r.userId))
    off()
    manager.upsert(entry('a'))

    expect(seen).toEqual([])
  })

  it('does not cut a surrogate pair when truncating the last comment', () => {
    const manager = new UserStatsManager()
    const record = manager.recordComment(
      OmikenCommentSchema.parse({
        id: 'c1',
        userId: 'u',
        userName: 'U',
        timestamp: 1,
        comment: `${'a'.repeat(LAST_COMMENT_MAX_LENGTH - 1)}😀`,
        meta: { no: 1, tc: 1, lc: 1 },
      })
    )

    expect(record.lastComment).toBe('a'.repeat(LAST_COMMENT_MAX_LENGTH - 1))
  })
})
