// src/generator/stores/RecentComments/RecentCommentsManager.test.ts
import { describe, expect, it, vi } from 'vitest'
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

  it('最初の履歴は新着として通知せず、その後の新着だけを通知する', () => {
    const manager = new RecentCommentsManager()
    const listener = vi.fn()
    manager.subscribeNew(listener)

    manager.add([comment(1), comment(2)])
    expect(listener).not.toHaveBeenCalled()

    manager.add([comment(2), comment(3), comment(3), comment(4)])
    expect(listener).toHaveBeenCalledTimes(1)
    expect(listener.mock.calls[0]?.[0].map((c: OmikenCommentType) => c.id)).toEqual(['comment-3', 'comment-4'])
  })

  it('履歴が空でも読み込み済みとして扱う', () => {
    const manager = new RecentCommentsManager()
    const listener = vi.fn()
    manager.subscribeNew(listener)

    manager.add([])
    manager.add([comment(1)])

    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('購読解除後は通知しない', () => {
    const manager = new RecentCommentsManager()
    const listener = vi.fn()
    const unsubscribe = manager.subscribeNew(listener)
    manager.add([])

    unsubscribe()
    manager.add([comment(1)])

    expect(listener).not.toHaveBeenCalled()
  })

  it('reset後は次の受信分を履歴として扱う', () => {
    const manager = new RecentCommentsManager()
    const listener = vi.fn()
    manager.subscribeNew(listener)
    manager.add([comment(1)])

    manager.reset()
    manager.add([comment(2)])
    expect(listener).not.toHaveBeenCalled()

    manager.add([comment(3)])
    expect(listener).toHaveBeenCalledTimes(1)
  })

  it('resetで空になる', () => {
    const manager = new RecentCommentsManager()
    manager.add([comment(1)])
    manager.reset()

    expect(manager.getAll()).toEqual([])
  })
})
