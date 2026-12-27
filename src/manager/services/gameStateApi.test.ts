// src/manager/services/gameStateApi.test.ts
import { describe, expect, it, vi } from 'vitest'
import { gameStateApi } from './gameStateApi'

const log = { id: 'a', userId: 'u1', userName: 'user', score: 1, createdAt: 0 }

describe('appendGameLog(s): 旧プラグイン互換の streamId を送る', () => {
  it('appendGameLogs のリクエストに配信外形式の streamId が入る', async () => {
    const post = vi.fn(async () => ({
      code: 200,
      data: { streamId: '20261227-off', eventKey: 'contestRank', updatedAt: 0, appendedCount: 1, skippedCount: 0 },
    }))
    ;(gameStateApi as any).post = post

    await gameStateApi.appendGameLogs('contestRank', [log])

    expect(post).toHaveBeenCalledWith(
      'append-game-logs',
      expect.objectContaining({ streamId: expect.stringMatching(/^\d{8}-off$/), eventKey: 'contestRank' })
    )
  })

  it('appendGameLog のリクエストにも streamId が入る', async () => {
    const post = vi.fn(async () => ({
      code: 200,
      data: { streamId: '20261227-off', eventKey: 'race', updatedAt: 0, appended: true },
    }))
    ;(gameStateApi as any).post = post

    await gameStateApi.appendGameLog('race', log)

    expect(post).toHaveBeenCalledWith(
      'append-game-log',
      expect.objectContaining({ streamId: expect.stringMatching(/^\d{8}-off$/), eventKey: 'race' })
    )
  })
})
