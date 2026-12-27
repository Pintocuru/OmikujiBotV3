// server/core/commentFilters.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { OmikenCommentType } from '@/types/OmikenComment'
import type { CommentFilterRuleType } from '@/types/api'

const tags = vi.hoisted(() => new Map<string, string>())

vi.mock('@server/core/services/userStatsStore', () => ({
  getUserStatsTag: async (userId: string, key: string) => tags.get(`${userId}:${key}`),
}))

import { clearCommentFilters, runCommentFilters, setCommentFilterRules, COMMENT_FILTER_RULE_TTL_MS } from './commentFilters'

function comment(): Comment {
  return {
    id: 'c1',
    data: { comment: 'こんにちは', speechText: 'こんにちは', name: '元の名前', displayName: '元の名前', nickname: '元の名前' },
  } as Comment
}

function omiken(userId = 'user1'): OmikenCommentType {
  return { userId } as OmikenCommentType
}

const hideRule: CommentFilterRuleType = {
  when: { tagKey: 'contestRank', equals: '映す価値なし' },
  action: { type: 'hide' },
}
const renameRule: CommentFilterRuleType = {
  when: { tagKey: 'contestRank', equals: '三流' },
  action: { type: 'renameFromTag', tagKey: 'zakoshiName' },
}

beforeEach(() => {
  clearCommentFilters()
  tags.clear()
})

describe('runCommentFilters: ルール未登録', () => {
  it('コメントをそのまま返す', async () => {
    const input = comment()
    await expect(runCommentFilters(input, omiken())).resolves.toBe(input)
  })
})

describe('runCommentFilters: hide', () => {
  it('タグ値が一致したら false を返す', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    await expect(runCommentFilters(comment(), omiken(), 1000)).resolves.toBe(false)
  })

  it('タグ値が一致しなければ素通しする', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    tags.set('user1:contestRank', '一流')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })

  it('タグが無ければ素通しする', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })
})

describe('runCommentFilters: renameFromTag', () => {
  it('一致したら表示名を指定タグの値に差し替える', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    tags.set('user1:zakoshiName', 'ざこし')
    const result = await runCommentFilters(comment(), omiken(), 1000)
    expect(result).not.toBe(false)
    if (result !== false) {
      expect(result.data.name).toBe('ざこし')
      expect(result.data.displayName).toBe('ざこし')
      expect(result.data.nickname).toBe('ざこし')
    }
  })

  it('差し替え先タグが無ければ元の名前のまま', async () => {
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '三流')
    const result = await runCommentFilters(comment(), omiken(), 1000)
    if (result !== false) expect(result.data.name).toBe('元の名前')
  })
})

describe('setCommentFilterRules: 有効期間と所有者', () => {
  it('TTLを過ぎたら失効する', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000 + COMMENT_FILTER_RULE_TTL_MS)).resolves.toBe(input)
  })

  it('送り直すと有効期間が延びる', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    const expiresAt = setCommentFilterRules('owner', [hideRule], 1000 + COMMENT_FILTER_RULE_TTL_MS - 1)
    expect(expiresAt).toBe(1000 + COMMENT_FILTER_RULE_TTL_MS - 1 + COMMENT_FILTER_RULE_TTL_MS)
    tags.set('user1:contestRank', '映す価値なし')
    await expect(runCommentFilters(comment(), omiken(), 1000 + COMMENT_FILTER_RULE_TTL_MS)).resolves.toBe(false)
  })

  it('同じ所有者の登録は上書きされる', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    setCommentFilterRules('owner', [renameRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })

  it('空のルールで解除される', async () => {
    setCommentFilterRules('owner', [hideRule], 1000)
    expect(setCommentFilterRules('owner', [], 1000)).toBeNull()
    tags.set('user1:contestRank', '映す価値なし')
    const input = comment()
    await expect(runCommentFilters(input, omiken(), 1000)).resolves.toBe(input)
  })

  it('所有者が違えば両方のルールが効く', async () => {
    setCommentFilterRules('ownerA', [renameRule], 1000)
    setCommentFilterRules('ownerB', [hideRule], 1000)
    tags.set('user1:contestRank', '映す価値なし')
    await expect(runCommentFilters(comment(), omiken(), 1000)).resolves.toBe(false)
  })
})
