// src/generator/stores/RecentComments/RecentCommentsManager.test.ts
import { describe, expect, it } from 'vitest'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { RecentCommentsManager } from './RecentCommentsManager'

const comment = (n: number) =>
  ({
    id: `comment-${n}`,
    userId: `user-${n}`,
    userName: `user${n}`,
    profileImage: '',
    timestamp: n,
    comment: `コメント${n}`,
  }) as OmikenCommentType

describe('RecentCommentsManager', () => {
  it('履歴と新着を時刻順に保持し、同じコメントは重複させない', () => {
    const manager = new RecentCommentsManager()
    manager.add([comment(2), comment(1)])
    manager.add([comment(2), comment(3)])

    expect(manager.getAll().map((c) => c.id)).toEqual(['comment-1', 'comment-2', 'comment-3'])
  })

  it('直近50件だけを保持する', () => {
    const manager = new RecentCommentsManager()
    manager.add(Array.from({ length: 55 }, (_, i) => comment(i + 1)))

    expect(manager.getAll()).toHaveLength(50)
    expect(manager.getAll()[0]?.id).toBe('comment-6')
    expect(manager.getAll().at(-1)?.id).toBe('comment-55')
  })

  it('resetで空になる', () => {
    const manager = new RecentCommentsManager()
    manager.add([comment(1)])
    manager.reset()

    expect(manager.getAll()).toEqual([])
  })
})
