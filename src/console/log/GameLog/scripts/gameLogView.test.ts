// src/console/log/GameLog/scripts/gameLogView.test.ts
import { describe, expect, it } from 'vitest'
import {
  changeLogSort,
  defaultGameLogViewSettings,
  parseGameLogViewSettings,
  serializeGameLogViewSettings,
  setColumnVisible,
} from './gameLogView'

describe('parseGameLogViewSettings', () => {
  it('保存がなければ既定値', () => {
    expect(parseGameLogViewSettings(null)).toEqual(defaultGameLogViewSettings())
  })

  it('壊れた保存値は既定値に戻す', () => {
    expect(parseGameLogViewSettings('{broken')).toEqual(defaultGameLogViewSettings())
    expect(parseGameLogViewSettings('[1]')).toEqual(defaultGameLogViewSettings())
  })

  it('保存した設定を復元する (最後のタブ・タブごとの列・ログの並べ替え)', () => {
    let settings = defaultGameLogViewSettings()
    settings = { ...settings, tab: 'logs' }
    settings = setColumnVisible(settings, 'logs', 'flag', true)
    settings = setColumnVisible(settings, 'logs', 'icon', false)
    settings = setColumnVisible(settings, 'ranking', 'createdAt', false)
    settings = changeLogSort(settings, 'score')

    const restored = parseGameLogViewSettings(serializeGameLogViewSettings(settings))

    expect(restored).toEqual(settings)
    expect(restored.columns.logs).toMatchObject({ flag: true, icon: false })
    expect(restored.columns.ranking.createdAt).toBe(false)
    expect(restored.columns.users.draws).toBe(true) // 別のタブには影響しない
  })

  it('項目ごとに検証し、不正な値だけ既定値に戻す', () => {
    const restored = parseGameLogViewSettings(
      JSON.stringify({
        tab: 'nope',
        columns: { logs: { flag: 'yes', item: false }, unknown: { a: true } },
        logSortKey: 'bad',
        logSortDirection: 'asc',
      })
    )
    const defaults = defaultGameLogViewSettings()

    expect(restored.tab).toBe(defaults.tab)
    expect(restored.columns.logs.flag).toBe(defaults.columns.logs.flag)
    expect(restored.columns.logs.item).toBe(false)
    expect(restored.logSortKey).toBe(defaults.logSortKey)
    expect(restored.logSortDirection).toBe('asc')
  })

  it('名前の列は、保存値が false でも常時表示', () => {
    const restored = parseGameLogViewSettings(JSON.stringify({ columns: { logs: { user: false } } }))

    expect(restored.columns.logs.user).toBe(true)
  })
})

describe('setColumnVisible', () => {
  it('名前の列と、そのタブにない列は変えない', () => {
    const settings = defaultGameLogViewSettings()

    expect(setColumnVisible(settings, 'users', 'user', false)).toBe(settings)
    expect(setColumnVisible(settings, 'ranking', 'flag', true)).toBe(settings)
  })
})

describe('changeLogSort', () => {
  it('同じ項目なら向きが逆になり、別の項目は既定の向きから始める', () => {
    const settings = defaultGameLogViewSettings() // 時刻の新しい順
    const flipped = changeLogSort(settings, 'time')
    expect(flipped).toMatchObject({ logSortKey: 'time', logSortDirection: 'asc' })

    expect(changeLogSort(flipped, 'name')).toMatchObject({ logSortKey: 'name', logSortDirection: 'asc' })
    expect(changeLogSort(flipped, 'score')).toMatchObject({ logSortKey: 'score', logSortDirection: 'desc' })
  })
})
