// server/core/utils/userList.test.ts
import { describe, expect, it } from 'vitest'
import type { UserStatsControlType, UserStatsEntry } from '@/types/api'
import { buildUserList } from './userList'

const record = (userId: string, tc: number): UserStatsEntry =>
  ({
    userId,
    userName: userId,
    profileImage: '',
    timestamp: 1,
    tc,
    no: 0,
    isSyoken: false,
    giftPrice: 0,
    lastVisit: 1,
    lastComment: 'こんにちは',
    platformBadges: [{ url: 'https://example.com/member.png', label: 'メンバー' }],
    platformAccessLevel: 'member',
  }) as UserStatsEntry

describe('buildUserList', () => {
  it('tags を Record の形で操作結果から合わせ、未設定は空オブジェクトにする', () => {
    const controls = new Map<string, UserStatsControlType>([
      ['u1', { rev: 1, updatedAt: 1, tags: { role: '参加者', note: '' } }],
    ])
    const list = buildUserList([record('u1', 1), record('u2', 1)], controls, new Map())

    expect(list.find((user) => user.userId === 'u1')?.tags).toEqual({ role: '参加者', note: '' })
    expect(list.find((user) => user.userId === 'u2')?.tags).toEqual({})
  })

  it('称号 (title) とアプリ付与バッジ ({ url, label }[]) を操作結果から合わせる', () => {
    const badges = [{ url: 'https://example.com/badge.png', label: '優勝' }]
    const controls = new Map<string, UserStatsControlType>([
      ['u1', { rev: 1, updatedAt: 1, title: '不滅の挑戦者', badges }],
      ['manual:1', { rev: 1, updatedAt: 1, isManual: true, userName: '手動さん', title: '常連' }],
    ])
    const list = buildUserList([record('u1', 5)], controls, new Map())
    expect(list.find((u) => u.userId === 'u1')).toMatchObject({ title: '不滅の挑戦者', badges })
    expect(list.find((u) => u.userId === 'manual:1')).toMatchObject({ title: '常連', badges: [] })
  })

  it('プラットフォーム由来バッジとアクセスレベルをコメントユーザーだけに合成する', () => {
    const controls = new Map<string, UserStatsControlType>([
      ['manual:1', { rev: 1, updatedAt: 1, isManual: true, userName: '手動さん' }],
    ])
    const list = buildUserList([record('u1', 5)], controls, new Map())
    expect(list.find((u) => u.userId === 'u1')).toMatchObject({
      platformBadges: [{ url: 'https://example.com/member.png', label: 'メンバー' }],
      platformAccessLevel: 'member',
    })
    expect(list.find((u) => u.userId === 'manual:1')).toMatchObject({
      platformBadges: [],
      platformAccessLevel: 'basic',
    })
  })

  it('出力に pinned / order を含めない (操作結果に残っていてもコメント由来・手動ユーザーとも)', () => {
    const legacy = { rev: 1, updatedAt: 1, pinned: true, order: 2 } as UserStatsControlType
    const controls = new Map<string, UserStatsControlType>([
      ['u1', legacy],
      ['manual:1', { ...legacy, isManual: true, userName: '手動さん' }],
    ])
    const list = buildUserList([record('u1', 1)], controls, new Map())

    expect(list).toHaveLength(2)
    for (const item of list) {
      expect(item).not.toHaveProperty('pinned')
      expect(item).not.toHaveProperty('order')
    }
  })

  it('操作結果にないユーザーの称号は空文字、アプリ付与バッジは空配列', () => {
    const [item] = buildUserList([record('u2', 1)], new Map(), new Map())
    expect(item).toMatchObject({ title: '', badges: [] })
  })

  it('活動マップの値 (この枠でのコメント数・ギフト金額) を、各ユーザーに合流させる。tc は commentCount のまま', () => {
    const activity = new Map([['u1', { userName: '', profileImage: '', tc: 1234, no: 5, giftPrice: 5000 }]])
    const [item] = buildUserList([record('u1', 1234)], new Map(), activity)
    expect(item).toMatchObject({ userId: 'u1', commentCount: 1234, streamCommentCount: 5, giftPrice: 5000 })
  })

  it('活動マップにないユーザーと、手動ユーザーは 0', () => {
    const controls = new Map<string, UserStatsControlType>([
      ['manual:1', { rev: 1, updatedAt: 1, isManual: true, userName: '手動さん' }],
    ])
    const list = buildUserList([record('u2', 10)], controls, new Map())
    expect(list.find((u) => u.userId === 'u2')).toMatchObject({ commentCount: 10, streamCommentCount: 0, giftPrice: 0 })
    expect(list.find((u) => u.userId === 'manual:1')).toMatchObject({
      isManual: true,
      commentCount: 0,
      streamCommentCount: 0,
      giftPrice: 0,
    })
  })

  it('最新コメント本文を名簿から合わせ、手動ユーザーは空文字にする', () => {
    const controls = new Map<string, UserStatsControlType>([
      ['manual:1', { rev: 1, updatedAt: 1, isManual: true, userName: '手動さん' }],
    ])
    const list = buildUserList([record('u1', 5)], controls, new Map())
    expect(list.find((u) => u.userId === 'u1')).toMatchObject({ lastComment: 'こんにちは' })
    expect(list.find((u) => u.userId === 'manual:1')).toMatchObject({ lastComment: '' })
  })

  it('手動ユーザーは、活動マップに同じ userId があっても 0 のまま (コメント由来のユーザーだけが対象)', () => {
    const controls = new Map<string, UserStatsControlType>([
      ['manual:1', { rev: 1, updatedAt: 1, isManual: true, userName: '手動さん' }],
    ])
    const activity = new Map([['manual:1', { userName: '', profileImage: '', tc: 9, no: 9, giftPrice: 900 }]])
    const [item] = buildUserList([], controls, activity)
    expect(item).toMatchObject({ isManual: true, streamCommentCount: 0, giftPrice: 0 })
  })
})
