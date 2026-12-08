// src/sdk/subscribe/OmikenComment/OmikenCommentProcessor.test.ts
import { describe, expect, it } from 'vitest'
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { UserNameData } from '@onecomme.com/onesdk/types/UserData'
import { processOmikenComment } from './OmikenCommentProcessor'

const comment = (badges?: { url: string; label: string; type?: string }[], access: 'member' | 'moderator' = 'member') =>
  ({
    id: 'comment-1',
    service: 'youtube',
    data: {
      id: 'comment-1',
      userId: 'user-1',
      name: 'User',
      displayName: 'User',
      timestamp: '2026-12-04T00:00:00.000Z',
      profileImage: '',
      comment: 'hello',
      isOwner: false,
      isModerator: access === 'moderator',
      isMember: access === 'member',
      hasGift: false,
      badges,
    },
    meta: { no: 1, tc: 1, lc: 1 },
  }) as unknown as Comment

describe('processOmikenComment platform badges', () => {
  it('imports OneSDK badges as url/label pairs and retains access level', () => {
    const result = processOmikenComment(
      comment([{ url: 'https://example.com/member.png', label: 'メンバー', type: 'member' }])
    )
    expect(result).toMatchObject({
      platformBadges: [{ url: 'https://example.com/member.png', label: 'メンバー' }],
      accessLevel: 'member',
    })
  })

  it('returns an empty badge list when the platform provides no badges', () => {
    const result = processOmikenComment(comment(undefined, 'moderator'))
    expect(result).toMatchObject({ platformBadges: [], accessLevel: 'moderator' })
  })
})

describe('processOmikenComment meta counts', () => {
  const userData = (tc: number, lcts: string): UserNameData =>
    ({
      id: 'user-1',
      nickname: '',
      memo: '',
      lang: [],
      nameHistory: [],
      lcts,
      tc,
      tgc: 0,
      icon: '',
      badges: [],
      lst: '',
      label: '',
    }) as UserNameData

  const withoutMeta = () => {
    const base = comment() as unknown as Record<string, unknown>
    delete base.meta
    return base as unknown as Comment
  }

  it('fills tc from userData.tc + 1 when the comment has no count meta', () => {
    const result = processOmikenComment(withoutMeta(), userData(41, '2026-12-03T00:00:00.000Z'))
    expect(result?.meta.tc).toBe(42)
    expect(result?.meta.no).toBe(0)
    expect(result?.meta.isAgain).toBe(false)
  })

  it('prefers meta.tc over userData when meta has a count', () => {
    const result = processOmikenComment(comment(), userData(41, '2026-12-03T00:00:00.000Z'))
    expect(result?.meta.tc).toBe(1)
  })

  it('marks isAgain when the last comment was more than 7 days ago', () => {
    const result = processOmikenComment(withoutMeta(), userData(41, '2026-11-20T00:00:00.000Z'))
    expect(result?.meta.isAgain).toBe(true)
  })

  it('keeps tc at 0 when neither meta nor userData has a count', () => {
    const result = processOmikenComment(withoutMeta(), null)
    expect(result?.meta.tc).toBe(0)
    expect(result?.meta.isAgain).toBe(false)
  })
})
