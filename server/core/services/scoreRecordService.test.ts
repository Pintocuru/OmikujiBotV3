// server/core/services/scoreRecordService.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ files: new Map<string, unknown>() }))

vi.mock('@server/core/services/fileSystemService', () => ({
  loadFile: async (_root: string | null, name: string) => {
    if (!state.files.has(name)) throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return state.files.get(name)
  },
  saveFile: async (_root: string | null, name: string, value: string) => {
    state.files.set(name, JSON.parse(value))
  },
}))

const { appendScoreRecord, rollbackScoreRecords, listScoreRecords, updateScoreRecord, deleteScoreRecord } =
  await import('./scoreRecordService')

const input = {
  recordedAt: '2026-12-04T10:00:00.000Z',
  title: 'テスト記録',
  description: '概要',
  users: [{ userId: 'u1', userName: 'ユーザー', profileImage: '', score: 12, team: 'primary' as const }],
  teamScores: {},
  teamNames: {
    primary: '赤組',
    secondary: 'チーム2',
    accent: 'チーム7',
    neutral: 'チーム8',
    info: 'チーム5',
    success: 'チーム4',
    warning: 'チーム3',
    error: 'チーム1',
  },
}

describe('scoreRecordService', () => {
  beforeEach(() => state.files.clear())

  it('通し番号を保存し、連続記録で増やす', async () => {
    const first = await appendScoreRecord(input)
    const second = await appendScoreRecord(input)

    expect(first.record.number).toBe(1)
    expect(second.record.number).toBe(2)
    expect(state.files.get('score-records.json')).toMatchObject({
      nextNumber: 3,
      records: [{ number: 1 }, { number: 2 }],
    })
  })

  it('記録が削除されても nextNumber を維持して欠番を再利用しない', async () => {
    await appendScoreRecord(input)
    state.files.set('score-records.json', { nextNumber: 2, records: [] })

    const next = await appendScoreRecord(input)
    expect(next.record.number).toBe(2)
  })

  it('保存済みの記録を一覧取得する', async () => {
    await appendScoreRecord(input)
    await appendScoreRecord({ ...input, title: '2件目' })
    expect((await listScoreRecords()).map((record) => record.number)).toEqual([1, 2])
  })

  it('ロールバック後は未確定の番号を消費しない', async () => {
    const saved = await appendScoreRecord(input)
    await rollbackScoreRecords(saved.previous)

    const next = await appendScoreRecord(input)
    expect(next.record.number).toBe(1)
  })

  it('ロールバックは、追記と取り消しの間の編集・削除を巻き込まない', async () => {
    await appendScoreRecord(input) // #1
    await appendScoreRecord({ ...input, title: '2件目' }) // #2
    const saved = await appendScoreRecord({ ...input, title: '取り消す記録' }) // #3

    await updateScoreRecord(2, { title: '編集済み' })
    await deleteScoreRecord(1)
    await rollbackScoreRecords(saved.previous)

    const records = await listScoreRecords()
    expect(records.map((record) => [record.number, record.title])).toEqual([[2, '編集済み']])
    expect(state.files.get('score-records.json')).toMatchObject({ nextNumber: 3 })
  })

  it('記録帳が壊れている場合は空で上書きせず失敗する', async () => {
    state.files.set('score-records.json', { invalid: true })
    await expect(appendScoreRecord(input)).rejects.toThrow()
    expect(state.files.get('score-records.json')).toEqual({ invalid: true })
  })

  it('タイトル・概要だけを直し、指定しなかった項目と得点は変えない', async () => {
    await appendScoreRecord(input)

    const updated = await updateScoreRecord(1, { title: '直したタイトル' })
    expect(updated).toMatchObject({ number: 1, title: '直したタイトル', description: '概要', users: input.users })
    expect((await listScoreRecords())[0].title).toBe('直したタイトル')

    expect(await updateScoreRecord(1, { description: '' })).toMatchObject({ title: '直したタイトル', description: '' })
    expect(await updateScoreRecord(99, { title: 'なし' })).toBeNull()
  })

  it('ユーザーごとの得点・チームとチーム得点を直す', async () => {
    await appendScoreRecord(input)

    const updated = await updateScoreRecord(1, {
      users: [
        { userId: 'u1', userName: 'ユーザー', profileImage: '', score: 20, team: 'secondary' as const },
        { userId: 'u2', userName: '二人目', profileImage: '', score: 5, team: null },
      ],
      teamScores: { primary: 3 },
    })
    expect(updated).toMatchObject({
      number: 1,
      title: 'テスト記録',
      users: [
        { userId: 'u1', score: 20, team: 'secondary' },
        { userId: 'u2', score: 5, team: null },
      ],
      teamScores: { primary: 3 },
    })
    expect((await listScoreRecords())[0].users).toHaveLength(2)
  })

  it('記録日時を直す', async () => {
    await appendScoreRecord(input)

    const updated = await updateScoreRecord(1, { recordedAt: '2026-11-30T09:00:00.000Z' })
    expect(updated).toMatchObject({ number: 1, recordedAt: '2026-11-30T09:00:00.000Z', title: 'テスト記録' })
    expect((await listScoreRecords())[0].recordedAt).toBe('2026-11-30T09:00:00.000Z')
  })

  it('記録を削除しても nextNumber は減らさず、存在しない番号は false を返す', async () => {
    await appendScoreRecord(input)
    await appendScoreRecord(input)

    expect(await deleteScoreRecord(2)).toBe(true)
    expect(await deleteScoreRecord(2)).toBe(false)
    expect((await listScoreRecords()).map((record) => record.number)).toEqual([1])
    expect((await appendScoreRecord(input)).record.number).toBe(3)
  })

  it('チーム得点のない古い記録も読み込める', async () => {
    const { teamScores: _teamScores, ...legacy } = { ...input, number: 1 }
    state.files.set('score-records.json', { nextNumber: 2, records: [legacy] })
    expect((await listScoreRecords())[0].teamScores).toEqual({})
  })
})
