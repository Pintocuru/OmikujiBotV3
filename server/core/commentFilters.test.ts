// server/core/commentFilters.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { OmikenCommentType } from '@/types/OmikenComment'

const tags = vi.hoisted(() => new Map<string, string>())

vi.mock('@server/core/handlers/userStatsHandler', () => ({
  getUserStatsTag: async (userId: string, key: string) => tags.get(`${userId}:${key}`),
}))

import { clearCommentFilters, registerCommentFilter, runCommentFilters } from './commentFilters'

function comment(text = 'こんにちは'): Comment {
  return { id: 'c1', data: { comment: text, speechText: text } } as Comment
}

function omiken(userId = 'user1'): OmikenCommentType {
  return { userId } as OmikenCommentType
}

beforeEach(() => {
  clearCommentFilters()
  tags.clear()
  vi.spyOn(console, 'error').mockImplementation(() => undefined)
})

describe('runCommentFilters', () => {
  it('フィルター未登録ならコメントをそのまま返す', async () => {
    const input = comment()
    await expect(runCommentFilters(input, omiken())).resolves.toBe(input)
  })

  it('data.comment の書き換えが反映される', async () => {
    registerCommentFilter((c) => {
      c.data.comment = 'てけり・り'
    })
    const result = await runCommentFilters(comment(), omiken())
    expect(result).not.toBe(false)
    if (result !== false) expect(result.data.comment).toBe('てけり・り')
  })

  it('speechText を空にすると本文は残る', async () => {
    registerCommentFilter((c) => {
      c.data.speechText = ''
    })
    const result = await runCommentFilters(comment(), omiken())
    if (result !== false) {
      expect(result.data.comment).toBe('こんにちは')
      expect(result.data.speechText).toBe('')
    }
  })

  it('false を返すと後続フィルターは実行されない', async () => {
    const later = vi.fn()
    registerCommentFilter(() => false)
    registerCommentFilter(later)
    await expect(runCommentFilters(comment(), omiken())).resolves.toBe(false)
    expect(later).not.toHaveBeenCalled()
  })

  it('例外を投げたフィルターの加工は取り消され、後続が実行される', async () => {
    registerCommentFilter((c) => {
      c.data.comment = '壊れた加工'
      c.data.speechText = ''
      throw new Error('boom')
    })
    registerCommentFilter((c) => {
      c.data.comment += '！'
    })
    const result = await runCommentFilters(comment(), omiken())
    if (result !== false) {
      expect(result.data.comment).toBe('こんにちは！')
      expect(result.data.speechText).toBe('こんにちは')
    }
  })

  it('登録順に実行される', async () => {
    registerCommentFilter((c) => {
      c.data.comment += 'A'
    })
    registerCommentFilter((c) => {
      c.data.comment += 'B'
    })
    const result = await runCommentFilters(comment('x'), omiken())
    if (result !== false) expect(result.data.comment).toBe('xAB')
  })

  it('同じフィルターの二重登録は無視される', async () => {
    const filter = (c: Comment) => {
      c.data.comment += 'A'
    }
    registerCommentFilter(filter)
    registerCommentFilter(filter)
    const result = await runCommentFilters(comment('x'), omiken())
    if (result !== false) expect(result.data.comment).toBe('xA')
  })

  it('getTag はタグ値を返し、無ければ undefined', async () => {
    tags.set('user1:madnessMountain', '山頂')
    const seen: Array<string | undefined> = []
    registerCommentFilter(async (_c, context) => {
      seen.push(await context.getTag('madnessMountain'))
      seen.push(await context.getTag('unknown'))
    })
    await runCommentFilters(comment(), omiken())
    expect(seen).toEqual(['山頂', undefined])
  })
})
