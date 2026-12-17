// src/console/log/GameLog/scripts/summarizeState.test.ts
import { describe, expect, it } from 'vitest'
import type { GameStateType, GameLogType } from '@/types/api'
import { buildRanking, buildUserRows, eventLabelOf } from './summarizeState'

const log = (id: string, userId: string, score: number, at: number, item?: string): GameLogType => ({
  id,
  userId,
  score,
  createdAt: at,
  ...(item ? { item } : {}),
})

const state = (logs: GameLogType[], users: string[]): GameStateType =>
  ({
    eventKey: 'test',
    userMap: Object.fromEntries(
      users.map((userId, i) => [
        userId,
        {
          userId,
          totalDraws: 1,
          totalPoints: logs.filter((l) => l.userId === userId).reduce((s, l) => s + l.score, 0),
          totalWins: 0,
          bestScore: 0,
          ...(i === 0 ? { profileImage: 'https://example.com/a.png' } : {}),
        },
      ])
    ),
    logs,
  }) as GameStateType

describe('buildUserRows の自己ベスト', () => {
  const logs = [
    log('a1', 'alice', 100, 1),
    log('a2', 'alice', 300, 2),
    log('a3', 'alice', 200, 3),
    log('b1', 'bob', 50, 4),
    log('b2', 'bob', 10, 5),
  ]
  const users = ['alice', 'bob', 'carol'] // carol は userMap にだけ存在 (ログなし)

  it('高い基準: 各ユーザーの最大スコア', () => {
    const rows = buildUserRows(state(logs, users), 'high')
    expect(rows.find((r) => r.userId === 'alice')?.bestScore).toBe(300)
    expect(rows.find((r) => r.userId === 'bob')?.bestScore).toBe(50)
  })

  it('低い基準: 各ユーザーの最小スコア (ランキングの低い順・ユーザーごとに1件と一致)', () => {
    const st = state(logs, users)
    const rows = buildUserRows(st, 'low')
    expect(rows.find((r) => r.userId === 'alice')?.bestScore).toBe(100)
    expect(rows.find((r) => r.userId === 'bob')?.bestScore).toBe(10)
    const ranking = new Map(buildRanking(st, { sortOrder: 'low', unique: true }).map((r) => [r.userId, r.score]))
    for (const row of rows) {
      // ログのないユーザーはランキングに載らず、bestScore は 0
      expect(row.bestScore).toBe(ranking.get(row.userId) ?? 0)
    }
  })

  it('負のスコア: 低い基準では最小の値、高い基準では最大の値', () => {
    const st = state([log('n1', 'dave', -5, 1), log('n2', 'dave', -20, 2), log('n3', 'dave', 3, 3)], ['dave'])
    const low = buildUserRows(st, 'low').find((r) => r.userId === 'dave')
    const high = buildUserRows(st, 'high').find((r) => r.userId === 'dave')
    expect(low?.bestScore).toBe(-20)
    expect(high?.bestScore).toBe(3)
  })

  it('ログのないユーザー: bestLabel が null（画面で「-」）、bestScore は 0 を出さない表示になる', () => {
    const rows = buildUserRows(state(logs, users), 'high')
    const carol = rows.find((r) => r.userId === 'carol')
    expect(carol?.bestLabel).toBeNull()
    expect(carol?.bestShowScore).toBe(false)
  })

  it('累計ポイントの多い順・totalDraws / totalPoints は従来どおり userMap の値', () => {
    const st = state(logs, users)
    const rows = buildUserRows(st, 'low')
    expect(rows.map((r) => r.userId)).toEqual(['alice', 'bob', 'carol'])
    expect(rows.find((r) => r.userId === 'alice')?.totalPoints).toBe(600)
    expect(rows.find((r) => r.userId === 'alice')?.totalDraws).toBe(1)
  })

  it('item があるログ: ランキングと同じ label / showScore を持つ', () => {
    const st = state([log('t1', 'erin', 12300, 1, '12.3秒')], ['erin'])
    const row = buildUserRows(st, 'low').find((r) => r.userId === 'erin')
    expect(row?.bestLabel).toBe('12.3秒')
    expect(row?.bestShowScore).toBe(true)
    expect(row?.bestScore).toBe(12300)
  })

  it('デフォルトの基準は高い順', () => {
    const st = state(logs, users)
    const rows = buildUserRows(st)
    expect(rows.find((r) => r.userId === 'alice')?.bestScore).toBe(300)
  })
})

describe('eventLabelOf', () => {
  it('記録側が渡した表示名を使い、なければ eventKey のまま (古い記録)', () => {
    expect(eventLabelOf(state([], []), 'kujibikiPanel')).toBe('kujibikiPanel')
    expect(eventLabelOf({ ...state([], []), display: { label: 'おみくじ' } }, 'kujibikiPanel')).toBe('おみくじ')
    expect(eventLabelOf({ ...state([], []), display: { scoreLabel: 'スコア' } }, 'kujibikiPanel')).toBe('kujibikiPanel')
    expect(eventLabelOf(undefined, 'kujibikiPanel')).toBe('kujibikiPanel')
  })
})
