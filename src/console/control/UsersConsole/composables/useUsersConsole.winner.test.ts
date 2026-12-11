// src/console/control/UsersConsole/composables/useUsersConsole.winner.test.ts
// 優勝ボタンは、押す前の状態で宣言 / 解除を決めて送る (画面を先に変えたあとの状態で決めない)
import { beforeEach, describe, expect, it, vi } from 'vitest'

const declareWinner = vi.hoisted(() => vi.fn(async (_request: unknown) => ({})))

vi.mock('@/manager/services/userStatsApi', () => ({
  userStatsApi: { loadUsers: vi.fn(), declareWinner },
}))
vi.mock('@/console/common/composables/useConsoleRefresh', () => ({
  errorMessageOf: (error: unknown) => String(error),
  useConsoleRefresh: () => ({
    status: { value: 'online' },
    errorMessage: { value: '' },
    lastLoadedAt: { value: 0 },
    autoRefresh: { value: true },
    refresh: async () => undefined,
  }),
}))

import { useUsersConsole } from './useUsersConsole'

const sent = () => declareWinner.mock.calls.at(-1)?.[0]

describe('優勝宣言の送信内容', () => {
  beforeEach(() => declareWinner.mockClear())

  it('優勝がないときのチームボタンは、宣言を送る', async () => {
    const console = useUsersConsole()
    console.winner.value = null
    await console.declareTeamWinner('primary')
    expect(sent()).toEqual({ team: 'primary' })
  })

  it('優勝チームと同じボタンは、解除を送る', async () => {
    const console = useUsersConsole()
    console.winner.value = { team: 'primary', userId: null, declaredAt: 1 }
    await console.declareTeamWinner('primary')
    expect(sent()).toEqual({ team: null })
  })

  it('ユーザーも同じ (宣言 → 解除)', async () => {
    const console = useUsersConsole()
    console.winner.value = null
    await console.declareUserWinner('u1')
    expect(sent()).toEqual({ userId: 'u1' })

    console.winner.value = { team: null, userId: 'u1', declaredAt: 1 }
    await console.declareUserWinner('u1')
    expect(sent()).toEqual({ userId: null })
  })
})
