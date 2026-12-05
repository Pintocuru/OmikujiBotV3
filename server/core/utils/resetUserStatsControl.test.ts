// server/core/utils/resetUserStatsControl.test.ts
import { describe, expect, it } from 'vitest'
import type { UserStatsControlType } from '@/types/api'
import { resetUserStatsControl } from './resetUserStatsControl'

const control: UserStatsControlType = {
  rev: 1,
  updatedAt: 10,
  score: 25,
  team: 'success',
  order: 3,
  pinned: true,
  tags: { role: '常連' },
  title: '覇者',
  badges: [{ url: 'https://example.com/badge.png', label: '優勝' }],
  isManual: true,
  userName: 'テストユーザー',
}

describe('resetUserStatsControl', () => {
  it('score だけを初期化し、他の項目を保持する', () => {
    const result = resetUserStatsControl(control, ['score'], 2, 20)
    expect(result).not.toHaveProperty('score')
    expect(result).toMatchObject({
      team: 'success',
      order: 3,
      pinned: true,
      tags: { role: '常連' },
      title: '覇者',
      badges: control.badges,
    })
    expect(result).toMatchObject({ rev: 2, updatedAt: 20 })
  })

  it('team だけを初期化し、並び順・ピン・タグを保持する', () => {
    const result = resetUserStatsControl(control, ['team'], 2, 20)
    expect(result).not.toHaveProperty('team')
    expect(result).toMatchObject({
      score: 25,
      order: 3,
      pinned: true,
      tags: { role: '常連' },
      title: '覇者',
      badges: control.badges,
    })
  })

  it('複数項目をまとめて初期化できる', () => {
    const result = resetUserStatsControl(control, ['tags', 'title', 'badges'], 2, 20)
    expect(result).not.toHaveProperty('tags')
    expect(result).not.toHaveProperty('title')
    expect(result).not.toHaveProperty('badges')
    expect(result).toMatchObject({ score: 25, team: 'success', order: 3, pinned: true })
  })

  it('teamScore はユーザーごとの項目を変更しない', () => {
    const result = resetUserStatsControl(control, ['teamScore'], 2, 20)
    expect(result).toEqual({ ...control, rev: 2, updatedAt: 20 })
  })
})
