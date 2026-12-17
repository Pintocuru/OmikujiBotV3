// server/core/handlers/gameStateHandler.test.ts
import { beforeEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({
  files: new Map<string, any>(),
  streamId: '20261020-2130',
  resolveCalls: 0,
}))

vi.mock('@server/core/services/fileSystemService', () => ({
  loadFile: async (_root: string | null, name: string) => {
    if (!state.files.has(name)) throw Object.assign(new Error('not found'), { code: 'ENOENT' })
    return JSON.parse(state.files.get(name))
  },
  saveFile: async (_root: string | null, name: string, content: string) => {
    state.files.set(name, content)
  },
  getFileList: async () => [],
  deleteFile: async () => undefined,
}))

vi.mock('@server/core/services/streamActivityService', () => ({
  resolveGameLogStreamId: async () => {
    state.resolveCalls++
    return state.streamId
  },
}))

import { appendGameLog, appendGameLogs } from './gameStateHandler'

const log = (id: string, userId = 'u1', score = 10) => ({ id, userId, score, createdAt: 1 })
const saved = (name: string) => JSON.parse(state.files.get(name))

beforeEach(() => {
  state.files.clear()
  state.streamId = '20261020-2130'
  state.resolveCalls = 0
})

describe('appendGameLog: 配信ID はサーバーが決める', () => {
  it('配信中は、サーバーが決めた枠の ID のファイルに記録する', async () => {
    const result = await appendGameLog({ eventKey: 'kujibikiPanel', log: log('a') })

    expect(result.code).toBe(200)
    expect((result.data as any).streamId).toBe('20261020-2130')
    expect(saved('20261020-2130.json').states.kujibikiPanel.logs).toHaveLength(1)
  })

  it('配信外は、その日の日付の ID のファイルに記録する (何回開き直しても同じファイル)', async () => {
    state.streamId = '20261020-off'
    await appendGameLog({ eventKey: 'kujibikiPanel', log: log('a') })
    await appendGameLog({ eventKey: 'kujibikiPanel', log: log('b') })

    expect([...state.files.keys()]).toEqual(['20261020-off.json'])
    expect(saved('20261020-off.json').states.kujibikiPanel.logs).toHaveLength(2)
  })

  it('旧クライアントが streamId を送ってきても、サーバーの振り分けが優先される', async () => {
    const result = await appendGameLog({ streamId: '20261020-0900', eventKey: 'oshikuraChain', log: log('a') })

    expect((result.data as any).streamId).toBe('20261020-2130')
    expect([...state.files.keys()]).toEqual(['20261020-2130.json'])
  })

  it('不正な eventKey は、振り分けの前に断る', async () => {
    const result = await appendGameLog({ eventKey: '__proto__', log: log('a') })

    expect(result.code).toBe(400)
    expect(state.resolveCalls).toBe(0)
  })
})

describe('appendGameLogs: 配信ID はサーバーが決める', () => {
  it('まとめて追記しても、サーバーが決めた ID のファイルに入り、旧クライアントの streamId は無視される', async () => {
    const result = await appendGameLogs({
      streamId: '20261020-0900',
      eventKey: 'race',
      logs: [log('a'), log('b', 'u2')],
    })

    expect((result.data as any).streamId).toBe('20261020-2130')
    expect((result.data as any).appendedCount).toBe(2)
    expect([...state.files.keys()]).toEqual(['20261020-2130.json'])
  })
})

describe('display (表示名・見出し)', () => {
  const display = { label: 'おみくじ', scoreLabel: 'スコア', itemLabel: '結果' }

  it('渡された表示情報を eventKey の state に保存する', async () => {
    await appendGameLog({ eventKey: 'kujibikiPanel', log: log('a'), display })

    expect(saved('20261020-2130.json').states.kujibikiPanel.display).toEqual(display)
  })

  it('記録のたびに、最新のもので丸ごと上書きする', async () => {
    await appendGameLog({ eventKey: 'kujibikiPanel', log: log('a'), display })
    await appendGameLog({ eventKey: 'kujibikiPanel', log: log('b'), display: { label: 'くじ' } })

    expect(saved('20261020-2130.json').states.kujibikiPanel.display).toEqual({ label: 'くじ' })
  })

  it('渡されなかったときは、保存済みの表示情報をそのまま残す (Product 側など、渡さない記録側)', async () => {
    await appendGameLog({ eventKey: 'kujibikiPanel', log: log('a'), display })
    await appendGameLog({ eventKey: 'kujibikiPanel', log: log('b') })

    const file = saved('20261020-2130.json')
    expect(file.states.kujibikiPanel.display).toEqual(display)
    expect(file.states.kujibikiPanel.logs).toHaveLength(2)
  })

  it('表示情報がない記録でも保存できる (従来どおり)', async () => {
    await appendGameLog({ eventKey: 'oshikuraChain', log: log('a') })

    expect(saved('20261020-2130.json').states.oshikuraChain.display).toBeUndefined()
  })

  it('まとめて追記でも保存・上書きされる。eventKey ごとに別々', async () => {
    await appendGameLogs({ eventKey: 'race', logs: [log('a')], display })
    await appendGameLog({ eventKey: 'other', log: log('b'), display: { label: '別' } })

    const file = saved('20261020-2130.json')
    expect(file.states.race.display).toEqual(display)
    expect(file.states.other.display).toEqual({ label: '別' })
  })

  it('長すぎる表示情報は断る', async () => {
    const result = await appendGameLog({ eventKey: 'k', log: log('a'), display: { label: 'あ'.repeat(101) } })

    expect(result.code).toBe(400)
  })
})
