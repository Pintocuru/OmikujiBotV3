// server/core/services/streamActivityFileStore.test.ts
// ファイルへの保存・読み込み (fileSystemService はメモリ上の偽物に差し替える)
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { DIR_NAME } from '@server/core/constants'

const files = new Map<string, string>() // ファイル名 → 内容 (DIR_NAME.streamActivity の中)
const calls = { dirs: new Set<string | null>() }

vi.mock('./fileSystemService', () => ({
  getFileList: async (root: string | null) => {
    calls.dirs.add(root)
    return [...files.keys()].map((name) => ({ name, modified: '2026-12-03T00:00:00.000Z' }))
  },
  loadFile: async (_root: string | null, name: string) => {
    const text = files.get(name)
    if (text === undefined) throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return JSON.parse(text)
  },
  saveFile: async (root: string | null, name: string, data: string) => {
    calls.dirs.add(root)
    files.set(name, data)
  },
  moveFile: async (_root: string | null, from: string, to: string) => {
    files.set(to, files.get(from)!)
    files.delete(from)
  },
}))

const { streamActivityFileStore } = await import('./streamActivityFileStore')

describe('streamActivityFileStore', () => {
  beforeEach(() => {
    files.clear()
    calls.dirs.clear()
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
  })

  it('枠ごとに1ファイルで、GameLog (data/streams) とは別の場所に保存する', async () => {
    await streamActivityFileStore.save({
      streamId: '20261203-1200',
      users: new Map([['u1', { userName: '', profileImage: '', tc: 5, no: 1, giftPrice: 100 }]]),
    })
    expect([...files.keys()]).toEqual(['20261203-1200.json'])
    expect(calls.dirs.has(DIR_NAME.streamActivity)).toBe(true)
    expect(DIR_NAME.streamActivity).not.toBe(DIR_NAME.streams)
  })

  it('保存したものを読み戻せる', async () => {
    const users = new Map([['u1', { userName: '', profileImage: '', tc: 5, no: 1, giftPrice: 100 }]])
    await streamActivityFileStore.save({ streamId: '20261203-1200', users })
    expect(await streamActivityFileStore.loadLatest()).toEqual({ streamId: '20261203-1200', users })
  })

  it('名前とアイコンも保存して、読み戻せる', async () => {
    const users = new Map([
      ['u1', { userName: 'たろう', profileImage: 'https://example.com/a.png', tc: 5, no: 1, giftPrice: 100 }],
    ])
    await streamActivityFileStore.save({ streamId: '20261203-1200', users })
    const saved = JSON.parse(files.get('20261203-1200.json')!)
    expect(saved.users.u1).toEqual({
      userName: 'たろう',
      profileImage: 'https://example.com/a.png',
      tc: 5,
      no: 1,
      giftPrice: 100,
    })
    expect(await streamActivityFileStore.loadLatest()).toEqual({ streamId: '20261203-1200', users })
  })

  it('名前・アイコンを保存する前の過去のファイルも読める (どちらも空になる)', async () => {
    files.set(
      '20261203-1200.json',
      JSON.stringify({ streamId: '20261203-1200', users: { old: { tc: 7, no: 2, giftPrice: 300 } } })
    )
    const loaded = await streamActivityFileStore.loadLatest()
    expect(loaded?.users.get('old')).toEqual({ userName: '', profileImage: '', tc: 7, no: 2, giftPrice: 300 })
  })

  it('直近 (枠 ID が最後) の枠を返す。枠 ID として読めないファイルは無視する', async () => {
    const empty = JSON.stringify({ streamId: 'x', users: {} })
    files.set('20261203-1200.json', JSON.stringify({ streamId: '20261203-1200', users: {} }))
    files.set(
      '20261204-0915.json',
      JSON.stringify({ streamId: '20261204-0915', users: { a: { tc: 1, no: 1, giftPrice: 0 } } })
    )
    files.set('20261205-0000.corrupt-1.json', empty)
    files.set('memo.txt', empty)
    expect((await streamActivityFileStore.loadLatest())?.streamId).toBe('20261204-0915')
  })

  it('保存済みの枠がなければ null', async () => {
    expect(await streamActivityFileStore.loadLatest()).toBeNull()
  })

  it('読めないファイルは別名に退避し、null を返す (次の保存で上書きして消さない)', async () => {
    files.set('20261203-1200.json', '{"streamId":"20261203-1200","users":{"u1":{"tc":"x"}}}')
    expect(await streamActivityFileStore.loadLatest()).toBeNull()
    const names = [...files.keys()]
    expect(names).toHaveLength(1)
    expect(names[0]).toMatch(/^20261203-1200\.corrupt-\d+\.json$/)
  })
})
