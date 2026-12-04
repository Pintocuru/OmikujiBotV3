// src/sdk/subscribe/OmikenComment/OmikenCommentProcessor.test.ts
import { describe, expect, it } from 'vitest'
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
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
