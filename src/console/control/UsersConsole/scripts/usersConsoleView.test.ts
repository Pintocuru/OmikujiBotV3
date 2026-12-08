// src/console/control/UsersConsole/scripts/usersConsoleView.test.ts
import { describe, expect, it } from 'vitest'
import {
  defaultUsersConsoleViewSettings,
  parseUsersConsoleViewSettings,
  serializeUsersConsoleViewSettings,
  setColumnVisible,
  toggleHiddenUser,
  togglePinnedUser,
} from './usersConsoleView'

describe('parseUsersConsoleViewSettings', () => {
  it('保存値がないときは既定値 (新着順・全列表示) を返す', () => {
    expect(parseUsersConsoleViewSettings(null)).toEqual(defaultUsersConsoleViewSettings())
    expect(parseUsersConsoleViewSettings('')).toEqual(defaultUsersConsoleViewSettings())
  })

  it('壊れた保存値は既定値に戻す', () => {
    expect(parseUsersConsoleViewSettings('{壊れている')).toEqual(defaultUsersConsoleViewSettings())
    expect(parseUsersConsoleViewSettings('"文字列"')).toEqual(defaultUsersConsoleViewSettings())
  })

  it('保存した設定をそのまま読み戻せる', () => {
    const settings = {
      ...defaultUsersConsoleViewSettings(),
      sortKey: 'gift' as const,
      sortDirection: 'asc' as const,
      columns: { user: true, team: false, score: true, gift: true, time: false, latestComment: true },
      teamBarsOpen: false,
      pinnedUserIds: ['a'],
      hiddenUserIds: ['b'],
    }
    expect(parseUsersConsoleViewSettings(serializeUsersConsoleViewSettings(settings))).toEqual(settings)
  })

  it('項目ごとに検証し、不正な項目だけ既定値に戻す。user 列は常時表示', () => {
    const parsed = parseUsersConsoleViewSettings(
      JSON.stringify({
        sortKey: 'unknown',
        sortDirection: 'desc',
        columns: { user: false, gift: 'yes', time: false },
        teamBarsOpen: 'no',
        pinnedUserIds: ['a', 1, 'a'],
        hiddenUserIds: 'b',
      })
    )
    expect(parsed.sortKey).toBe('recent')
    expect(parsed.sortDirection).toBe('desc')
    expect(parsed.columns).toMatchObject({ user: true, gift: true, time: false })
    expect(parsed.teamBarsOpen).toBe(true)
    expect(parsed.pinnedUserIds).toEqual(['a'])
    expect(parsed.hiddenUserIds).toEqual([])
  })
})

describe('setColumnVisible', () => {
  it('列の表示・非表示を切り替える。user 列は変えない', () => {
    const settings = defaultUsersConsoleViewSettings()
    expect(setColumnVisible(settings, 'gift', false).columns.gift).toBe(false)
    expect(setColumnVisible(settings, 'user', false)).toBe(settings)
  })
})

describe('togglePinnedUser / toggleHiddenUser', () => {
  it('ピン留めと隠すは排他 (付けるともう一方は外れる)', () => {
    const hidden = toggleHiddenUser(defaultUsersConsoleViewSettings(), 'a')
    expect(hidden.hiddenUserIds).toEqual(['a'])

    const pinned = togglePinnedUser(hidden, 'a')
    expect(pinned.pinnedUserIds).toEqual(['a'])
    expect(pinned.hiddenUserIds).toEqual([])

    const hiddenAgain = toggleHiddenUser(pinned, 'a')
    expect(hiddenAgain.hiddenUserIds).toEqual(['a'])
    expect(hiddenAgain.pinnedUserIds).toEqual([])
  })

  it('同じ操作をもう一度すると外れる', () => {
    const pinned = togglePinnedUser(defaultUsersConsoleViewSettings(), 'a')
    expect(togglePinnedUser(pinned, 'a').pinnedUserIds).toEqual([])
    const hidden = toggleHiddenUser(defaultUsersConsoleViewSettings(), 'a')
    expect(toggleHiddenUser(hidden, 'a').hiddenUserIds).toEqual([])
  })
})
