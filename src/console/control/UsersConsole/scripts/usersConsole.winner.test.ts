// src/console/control/UsersConsole/scripts/usersConsole.winner.test.ts
// 優勝宣言のトグル判定 (teamWinnerRequest / userWinnerRequest) と押された状態の確認。
import { describe, expect, it } from 'vitest'
import { isWinnerTeam, isWinnerUser, teamWinnerRequest, userWinnerRequest } from './usersConsole'

const winner = { team: 'success' as const, userId: 'u1', declaredAt: 1000 }

describe('優勝宣言のトグル判定', () => {
  it('優勝チームと同じチームの再押しは、解除 (team: null) を送る', () => {
    expect(teamWinnerRequest(winner, 'success')).toEqual({ team: null })
  })

  it('別のチームの押しは、そのまま宣言を送る (サーバーが切り替える)', () => {
    expect(teamWinnerRequest(winner, 'warning')).toEqual({ team: 'warning' })
  })

  it('優勝がないときの押しは、宣言を送る', () => {
    expect(teamWinnerRequest(null, 'warning')).toEqual({ team: 'warning' })
    expect(teamWinnerRequest({ team: null, userId: 'u1', declaredAt: 1000 }, 'warning')).toEqual({ team: 'warning' })
  })

  it('個人優勝も同じトグル判定をする', () => {
    expect(userWinnerRequest(winner, 'u1')).toEqual({ userId: null })
    expect(userWinnerRequest(winner, 'u2')).toEqual({ userId: 'u2' })
    expect(userWinnerRequest(null, 'u1')).toEqual({ userId: 'u1' })
    expect(userWinnerRequest({ team: 'success', userId: null, declaredAt: 1000 }, 'u1')).toEqual({ userId: 'u1' })
  })

  it('押された状態の判定は、現在の優勝と一致するときだけ true', () => {
    expect(isWinnerTeam(winner, 'success')).toBe(true)
    expect(isWinnerTeam(winner, 'warning')).toBe(false)
    expect(isWinnerTeam(null, 'success')).toBe(false)

    expect(isWinnerUser(winner, 'u1')).toBe(true)
    expect(isWinnerUser(winner, 'u2')).toBe(false)
    expect(isWinnerUser(null, 'u1')).toBe(false)
  })
})
