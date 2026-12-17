// src/console/log/GameLog/scripts/gameLogFilter.test.ts
import { describe, expect, it } from 'vitest'
import type { RankingRow } from '@/console/types'
import type { GameLogType, GameStateType } from '@/types/api'
import { filterRankingRows, filterUserRows, sortLogRows } from './gameLogFilter'
import type { UserStatsRow } from './summarizeState'

const row = (logId: string, userName: string, score: number, createdAt: number, item?: string): RankingRow => ({
  rank: 0,
  logId,
  userId: userName,
  userName,
  score,
  label: item || String(score),
  showScore: false,
  createdAt,
  ...(item ? { item } : {}),
})

const rows = [
  row('1', 'たろう', 10, 100, '【大吉】おめでとう'),
  row('2', 'Hanako', 30, 200, '【末吉】ふつう'),
  row('3', 'じろう', 20, 300),
]

describe('filterRankingRows', () => {
  it('検索語が空なら、そのまま返す', () => {
    expect(filterRankingRows(rows, '')).toBe(rows)
    expect(filterRankingRows(rows, '   ')).toBe(rows)
  })

  it('ユーザー名で絞り込む (大文字小文字を区別しない)', () => {
    expect(filterRankingRows(rows, 'hana').map((r) => r.logId)).toEqual(['2'])
    expect(filterRankingRows(rows, 'ろう').map((r) => r.logId)).toEqual(['1', '3'])
  })

  it('item の文字列で絞り込む。item のない行は、点数の表示では当たらない', () => {
    expect(filterRankingRows(rows, '大吉').map((r) => r.logId)).toEqual(['1'])
    expect(filterRankingRows(rows, '20')).toEqual([])
  })
})

describe('filterUserRows', () => {
  const log = (id: string, userId: string, item?: string): GameLogType => ({
    id,
    userId,
    score: 1,
    createdAt: 1,
    ...(item ? { item } : {}),
  })
  const state = {
    eventKey: 'k',
    userMap: {},
    logs: [log('a', 'u1', '【大吉】'), log('b', 'u2', '【凶】')],
  } as GameStateType
  const user = (userId: string, userName: string): UserStatsRow => ({
    userId,
    userName,
    totalDraws: 1,
    totalPoints: 1,
    bestScore: 1,
    bestLabel: '1',
    bestShowScore: false,
    lastPlayedAt: 1,
  })
  const users = [user('u1', 'たろう'), user('u2', 'じろう')]

  it('ユーザー名か、そのユーザーのログの item で絞り込む', () => {
    expect(filterUserRows(users, state, 'たろ').map((u) => u.userId)).toEqual(['u1'])
    expect(filterUserRows(users, state, '凶').map((u) => u.userId)).toEqual(['u2'])
    expect(filterUserRows(users, state, '')).toBe(users)
  })
})

describe('sortLogRows', () => {
  it('時刻・スコア・名前で、向きを切り替えて並べ替える', () => {
    expect(sortLogRows(rows, 'time', 'desc').map((r) => r.logId)).toEqual(['3', '2', '1'])
    expect(sortLogRows(rows, 'time', 'asc').map((r) => r.logId)).toEqual(['1', '2', '3'])
    expect(sortLogRows(rows, 'score', 'desc').map((r) => r.logId)).toEqual(['2', '3', '1'])
    expect(sortLogRows(rows, 'score', 'asc').map((r) => r.logId)).toEqual(['1', '3', '2'])
    expect(sortLogRows(rows, 'name', 'asc').map((r) => r.userName)).toEqual(
      [...rows.map((r) => r.userName)].sort((a, b) => a.localeCompare(b))
    )
  })

  it('同じ値のときは新しい順で、元の配列は変えない', () => {
    const same = [row('1', 'a', 5, 100), row('2', 'b', 5, 200)]

    expect(sortLogRows(same, 'score', 'desc').map((r) => r.logId)).toEqual(['2', '1'])
    expect(same.map((r) => r.logId)).toEqual(['1', '2'])
  })
})
