// src/ui/comment/UserComment/scripts/userComment.test.ts
import { describe, expect, it } from 'vitest'
import type { BotMessageBubbleType } from '@/types/generator'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { UserCommentSchema } from '@/types/ui/comment/UserCommentSchema'
import { ANONYMOUS_NAME, resolveCommentName, resolveCommentTags, resolveCommentTitle } from './userCommentName'
import { buildAllCommentEntries, buildEntries, type UserCommentUser } from './userCommentEntries'

const make = (id: string, origin?: { userName: string; userId: string; profileImage: string; comment: string }) =>
  ({ id, origin, bubble: { message: `結果${id}` } }) as unknown as BotMessageBubbleType
const comment = (n: number) =>
  ({
    id: `comment-${n}`,
    userId: `id${n}`,
    userName: `u${n}`,
    profileImage: `icon-${n}.png`,
    timestamp: n,
    comment: `コメント${n}`,
  }) as OmikenCommentType

describe('UserCommentSchema', () => {
  it('タグキーの初期値は空で、最大2つまで保持する', () => {
    expect(UserCommentSchema.parse({})).toEqual({ component: 'standard', tagKeys: [] })
    expect(UserCommentSchema.parse({ tagKeys: ['job', 'role', 'extra'] }).tagKeys).toEqual(['job', 'role'])
  })

  it('旧データの maxItems / nameMode は無視する', () => {
    expect(UserCommentSchema.parse({ maxItems: 2, nameMode: 'anonymous' })).toEqual({
      component: 'standard',
      tagKeys: [],
    })
  })
})

describe('resolveCommentName', () => {
  it('ユーザー名を返し、空なら名無しさんにする', () => {
    expect(resolveCommentName({ userName: 'たろう' })).toBe('たろう')
    expect(resolveCommentName({ userName: '  ' })).toBe(ANONYMOUS_NAME)
  })
})

describe('resolveCommentTags', () => {
  it('設定順に値を返し、空・重複・未設定は除く', () => {
    expect(resolveCommentTags(['job', '', 'job', 'role'], { job: ' 勇者 ', role: '隊長' })).toEqual(['勇者', '隊長'])
    expect(resolveCommentTags(['job'], undefined)).toEqual([])
    expect(resolveCommentTags(['job'], { job: ' ' })).toEqual([])
  })
})

describe('buildEntries', () => {
  const origin = (n: number) => ({
    userName: `u${n}`,
    userId: `id${n}`,
    profileImage: `icon-${n}.png`,
    comment: `コメント${n}`,
  })

  it('origin のないメッセージは除く', () => {
    const entries = buildEntries([make('1', origin(1)), make('2'), make('3', origin(3))])
    expect(entries.map((e) => e.id)).toEqual(['1', '3'])
  })

  it('直近50件を古い順で返す', () => {
    const entries = buildEntries(Array.from({ length: 55 }, (_, i) => make(String(i + 1), origin(i + 1))))
    expect(entries).toHaveLength(50)
    expect(entries[0]?.id).toBe('6')
    expect(entries.at(-1)?.id).toBe('55')
  })

  it('コメント・結果・アイコン・二つ名・タグを取り出す', () => {
    const users: Record<string, UserCommentUser> = {
      id1: { title: '隊長', tags: { job: '勇者', role: '隊長' } },
    }
    const [entry] = buildEntries([make('1', origin(1))], ['job', 'role'], (id) => users[id] ?? null)
    expect(entry).toMatchObject({
      name: 'u1',
      profileImage: 'icon-1.png',
      title: '隊長',
      tags: ['勇者', '隊長'],
      comment: 'コメント1',
      reply: '結果1',
    })
  })
})

describe('buildAllCommentEntries', () => {
  it('直近50件を新しい順で返し、二つ名は出さない', () => {
    const users: Record<string, UserCommentUser> = {
      id55: { title: '隊長', tags: { job: '勇者', role: '隊長' } },
    }
    const entries = buildAllCommentEntries(
      Array.from({ length: 55 }, (_, i) => comment(i + 1)),
      ['job', 'role'],
      (id) => users[id] ?? null
    )

    expect(entries).toHaveLength(50)
    expect(entries[0]).toMatchObject({
      id: 'comment-55',
      name: 'u55',
      profileImage: 'icon-55.png',
      title: '',
      tags: ['勇者', '隊長'],
      comment: 'コメント55',
      reply: '',
    })
    expect(entries.at(-1)?.id).toBe('comment-6')
  })
})

describe('resolveCommentTitle', () => {
  it('二つ名を返す。未設定は空', () => {
    expect(resolveCommentTitle(' 隊長 ')).toBe('隊長')
    expect(resolveCommentTitle(undefined)).toBe('')
  })
})
