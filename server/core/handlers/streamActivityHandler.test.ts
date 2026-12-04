// server/core/handlers/streamActivityHandler.test.ts
// 閲覧用 API (一覧・読み込み・削除)。fileSystemService はメモリ上の偽物に差し替える
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { HTTP } from '@server/core/constants'

const files = new Map<string, { text: string; modified: string }>() // ファイル名 → 内容・更新日時
const calls = { loads: [] as string[], deletes: [] as string[] }

vi.mock('@server/core/services/fileSystemService', () => ({
  getFileList: async () => [...files.entries()].map(([name, f]) => ({ name, modified: f.modified })),
  loadFile: async (_root: string | null, name: string) => {
    calls.loads.push(name)
    const file = files.get(name)
    if (!file) throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return JSON.parse(file.text)
  },
  deleteFile: async (_root: string | null, name: string) => {
    calls.deletes.push(name)
    if (!files.delete(name)) throw Object.assign(new Error('not found'), { code: 'ENOENT' })
  },
  saveFile: async () => undefined,
  moveFile: async () => undefined,
}))

const { listStreamActivities, loadStreamActivity, deleteStreamActivity, clearUserCountCache } =
  await import('./streamActivityHandler')
const { startSingleStreamActivity, getCurrentStreamActivityId } =
  await import('@server/core/services/streamActivityService')

const put = (streamId: string, users: Record<string, unknown>, modified: string) =>
  files.set(`${streamId}.json`, { text: JSON.stringify({ streamId, users }), modified })

describe('streamActivityHandler', () => {
  beforeEach(() => {
    files.clear()
    calls.loads = []
    calls.deletes = []
    clearUserCountCache()
    vi.spyOn(console, 'error').mockImplementation(() => undefined)
    vi.spyOn(console, 'info').mockImplementation(() => undefined)
  })

  describe('listStreamActivities', () => {
    it('更新日時の新しい順に、streamId / updatedAt / userCount を返す', async () => {
      put('20261201-2100', { a: { tc: 1, no: 1, giftPrice: 0 } }, '2026-12-01T13:00:00.000Z')
      put(
        '20261203-2000',
        { a: { tc: 1, no: 1, giftPrice: 0 }, b: { tc: 2, no: 2, giftPrice: 0 } },
        '2026-12-03T12:00:00.000Z'
      )
      put('20261202-2100', {}, '2026-12-02T13:00:00.000Z')

      const result = await listStreamActivities()
      expect(result.code).toBe(HTTP.OK)
      expect(result.data).toEqual([
        { streamId: '20261203-2000', updatedAt: Date.parse('2026-12-03T12:00:00.000Z'), userCount: 2 },
        { streamId: '20261202-2100', updatedAt: Date.parse('2026-12-02T13:00:00.000Z'), userCount: 0 },
        { streamId: '20261201-2100', updatedAt: Date.parse('2026-12-01T13:00:00.000Z'), userCount: 1 },
      ])
    })

    it('保存済みの枠がなければ空の配列', async () => {
      expect((await listStreamActivities()).data).toEqual([])
    })

    it('枠 ID として読めないファイル (退避したもの・サブフォルダ・json 以外) と、壊れたファイルは含めない', async () => {
      put('20261203-2000', { a: { tc: 1, no: 1, giftPrice: 0 } }, '2026-12-03T12:00:00.000Z')
      put('20261203-2100.corrupt-1', {}, '2026-12-03T13:00:00.000Z')
      files.set('sub/20261203-2200.json', { text: '{}', modified: '2026-12-03T14:00:00.000Z' })
      files.set('memo.txt', { text: '{}', modified: '2026-12-03T15:00:00.000Z' })
      files.set('20261203-2300.json', {
        text: '{"streamId":"20261203-2300","users":{"a":{"tc":"x"}}}',
        modified: '2026-12-03T16:00:00.000Z',
      })

      const result = await listStreamActivities()
      expect((result.data as { streamId: string }[]).map((i) => i.streamId)).toEqual(['20261203-2000'])
    })

    it('更新日時が変わっていない枠は、ファイルを読み直さない (変わったら読み直す)', async () => {
      put('20261203-2000', { a: { tc: 1, no: 1, giftPrice: 0 } }, '2026-12-03T12:00:00.000Z')
      await listStreamActivities()
      await listStreamActivities()
      expect(calls.loads).toEqual(['20261203-2000.json'])

      put(
        '20261203-2000',
        { a: { tc: 1, no: 1, giftPrice: 0 }, b: { tc: 1, no: 1, giftPrice: 0 } },
        '2026-12-03T12:05:00.000Z'
      )
      const result = await listStreamActivities()
      expect(calls.loads).toHaveLength(2)
      expect((result.data as { userCount: number }[])[0].userCount).toBe(2)
    })
  })

  describe('loadStreamActivity', () => {
    it('1枠ぶんを { streamId, users: [...] } で返す (名前・アイコンが無い過去のファイルは空)', async () => {
      put(
        '20261203-2000',
        {
          a: { userName: 'たろう', profileImage: 'https://example.com/a.png', tc: 10, no: 3, giftPrice: 5000 },
          old: { tc: 7, no: 0, giftPrice: 0 },
        },
        '2026-12-03T12:00:00.000Z'
      )
      const result = await loadStreamActivity('20261203-2000')
      expect(result.code).toBe(HTTP.OK)
      expect(result.data).toEqual({
        streamId: '20261203-2000',
        users: [
          {
            userId: 'a',
            userName: 'たろう',
            profileImage: 'https://example.com/a.png',
            tc: 10,
            no: 3,
            giftPrice: 5000,
          },
          { userId: 'old', userName: '', profileImage: '', tc: 7, no: 0, giftPrice: 0 },
        ],
      })
    })

    it('存在しない streamId は 404', async () => {
      const result = await loadStreamActivity('20261203-2000')
      expect(result.code).toBe(HTTP.NOT_FOUND)
    })

    it('streamId が不正 (未指定・パスを含む) なら 400 で、ファイルは読まない', async () => {
      expect((await loadStreamActivity(undefined)).code).toBe(HTTP.BAD_REQUEST)
      expect((await loadStreamActivity('../secret')).code).toBe(HTTP.BAD_REQUEST)
      expect(calls.loads).toEqual([])
    })

    it('壊れたファイルは 500', async () => {
      files.set('20261203-2000.json', {
        text: '{"streamId":"20261203-2000","users":{"a":{"tc":"x"}}}',
        modified: '2026-12-03T12:00:00.000Z',
      })
      expect((await loadStreamActivity('20261203-2000')).code).toBe(HTTP.INTERNAL_ERROR)
    })
  })

  describe('deleteStreamActivity', () => {
    it('1枠ぶんのファイルを削除する', async () => {
      put('20261203-2000', {}, '2026-12-03T12:00:00.000Z')
      const result = await deleteStreamActivity('20261203-2000')
      expect(result.code).toBe(HTTP.OK)
      expect(calls.deletes).toEqual(['20261203-2000.json'])
      expect(files.size).toBe(0)
    })

    it('存在しない streamId は 404、不正な streamId は 400 (削除しない)', async () => {
      expect((await deleteStreamActivity('20261203-2000')).code).toBe(HTTP.NOT_FOUND)
      calls.deletes = []
      expect((await deleteStreamActivity('../secret')).code).toBe(HTTP.BAD_REQUEST)
      expect((await deleteStreamActivity(undefined)).code).toBe(HTTP.BAD_REQUEST)
      expect(calls.deletes).toEqual([])
    })

    it('進行中の枠 (いま集計している枠) は削除できない (409)', async () => {
      startSingleStreamActivity()
      const current = getCurrentStreamActivityId()!
      put(current, {}, '2026-12-03T12:00:00.000Z')

      const result = await deleteStreamActivity(current)
      expect(result.code).toBe(HTTP.CONFLICT)
      expect(calls.deletes).toEqual([])
      expect(files.size).toBe(1)
    })
  })
})
