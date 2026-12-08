// server/core/services/userListService.test.ts
// 名簿のリセット (わんコメの clear) と、枠ごとの活動 (コメント数・ギフト金額) の関係
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { OmikenCommentType } from '@/types/OmikenComment'

const comment = (userId: string, tc: number, no: number, giftPrice: number | null): OmikenCommentType =>
  ({
    userId,
    userName: userId,
    profileImage: '',
    comment: '',
    timestamp: 1,
    giftPrice,
    meta: { tc, no, lc: 0 },
  }) as OmikenCommentType

describe('userListService と枠ごとの活動', () => {
  let service: typeof import('./userListService')
  let activity: typeof import('./streamActivityService')

  beforeEach(async () => {
    vi.resetModules() // モジュールごとに持つ名簿・活動マップを、テストごとに空にする
    service = await import('./userListService')
    activity = await import('./streamActivityService')
  })

  it('コメントを記録すると、名簿と活動マップの両方が更新される', () => {
    service.recordUserComment(comment('u1', 10, 2, 300))
    expect(service.getCommentUsers().map((u) => u.userId)).toEqual(['u1'])
    expect(activity.getStreamActivity().get('u1')).toMatchObject({ tc: 10, no: 2, giftPrice: 300 })
  })

  it('名簿をリセット (clear) しても活動マップは残り、再コメントで合流する', () => {
    service.recordUserComment(comment('u1', 10, 2, 300))
    service.resetCommentUsers()
    expect(service.getCommentUsers()).toEqual([])
    expect(activity.getStreamActivity().get('u1')).toMatchObject({ tc: 10, no: 2, giftPrice: 300 })

    service.recordUserComment(comment('u1', 11, 3, 200))
    expect(service.getCommentUsers()).toHaveLength(1)
    expect(activity.getStreamActivity().get('u1')).toMatchObject({ tc: 11, no: 3, giftPrice: 500 })
  })

  it('OmikujiBot 自身のコメントは、どちらにも記録しない', async () => {
    const { POST_SETTINGS } = await import('@/sdk/PostSettings')
    service.recordUserComment(comment(POST_SETTINGS.botUserId, 1, 1, 0))
    expect(service.getCommentUsers()).toEqual([])
    expect(activity.getStreamActivity().size).toBe(0)
  })
})
