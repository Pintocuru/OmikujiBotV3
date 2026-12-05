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
  it('score だけを初期化し、管理項目と称号・バッジを保持する', () => {
    const result = resetUserStatsControl(control, 'score', 2, 20)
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

  it('管理項目だけを初期化し、score と称号・バッジを保持する', () => {
    const result = resetUserStatsControl(control, 'management', 2, 20)
    expect(result).not.toHaveProperty('team')
    expect(result).not.toHaveProperty('order')
    expect(result).not.toHaveProperty('pinned')
    expect(result).not.toHaveProperty('tags')
    expect(result).toMatchObject({ score: 25, title: '覇者', badges: control.badges })
  })

  it('称号・バッジだけを初期化し、score と管理項目を保持する', () => {
    const result = resetUserStatsControl(control, 'awards', 2, 20)
    expect(result).not.toHaveProperty('title')
    expect(result).not.toHaveProperty('badges')
    expect(result).toMatchObject({ score: 25, team: 'success', order: 3, pinned: true, tags: { role: '常連' } })
  })
})
