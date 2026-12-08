// src/common/UserStats/UserStatsManager.test.ts
import { describe, expect, it } from 'vitest'
import { OmikenCommentSchema } from '@/types/OmikenComment'
import { UserStatsManager } from './UserStatsManager'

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

describe('UserStatsManager platform badges', () => {
  it('replaces platform badges and access level with the latest comment', () => {
    const manager = new UserStatsManager()
    manager.recordComment(comment(1, 'メンバー1年目', 'member'))
    const latest = manager.recordComment(comment(2, 'メンバー2年目', 'moderator'))

    expect(latest.platformBadges).toEqual([{ url: 'https://example.com/メンバー2年目.png', label: 'メンバー2年目' }])
    expect(latest.platformAccessLevel).toBe('moderator')
  })
})
