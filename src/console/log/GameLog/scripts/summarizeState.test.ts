import { describe, expect, it } from 'vitest'
import type { GameStateType } from '@/types/api'
import { buildUserRows } from './summarizeState'

const state: GameStateType = {
  eventKey: 'test',
  userMap: {
    user1: { userId: 'user1', totalDraws: 2, totalPoints: 20, totalWins: 0, bestScore: 999 },
    user2: { userId: 'user2', totalDraws: 2, totalPoints: 10, totalWins: 0, bestScore: 999 },
    user3: { userId: 'user3', totalDraws: 0, totalPoints: 0, totalWins: 0, bestScore: 999 },
  },
  logs: [
    { id: 'log-1', userId: 'user1', userName: 'One', score: 12, item: '12秒', createdAt: 100 },
    { id: 'log-2', userId: 'user1', userName: 'One', score: 8, item: '8秒', createdAt: 200 },
    { id: 'log-3', userId: 'user2', userName: 'Two', score: -4, item: '−4点', createdAt: 300 },
    { id: 'log-4', userId: 'user2', userName: 'Two', score: -9, item: '−9点', createdAt: 400 },
  ],
}

describe('buildUserRows', () => {
  it('高い基準ではユーザーごとの最大スコアを表示する', () => {
    const rows = buildUserRows(state, 'high')
    expect(rows.find((row) => row.userId === 'user1')).toMatchObject({
      bestScore: 12,
      bestLabel: '12秒',
      bestShowScore: true,
    })
    expect(rows.find((row) => row.userId === 'user2')?.bestScore).toBe(-4)
  })

  it('低い基準ではユーザーごとの最小スコアを表示し、負数も扱う', () => {
    const rows = buildUserRows(state, 'low')
    expect(rows.find((row) => row.userId === 'user1')).toMatchObject({
      bestScore: 8,
      bestLabel: '8秒',
      bestShowScore: true,
    })
    expect(rows.find((row) => row.userId === 'user2')).toMatchObject({
      bestScore: -9,
      bestLabel: '−9点',
      bestShowScore: true,
    })
  })

  it('ログのないユーザーは自己ベストを - と表示する', () => {
    const row = buildUserRows(state, 'low').find((item) => item.userId === 'user3')
    expect(row).toMatchObject({ bestScore: 0, bestLabel: '-', bestShowScore: false })
  })
})
