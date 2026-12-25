// src/common/migrations/index.test.ts
import { describe, expect, it } from 'vitest'
import v2Sample from './__fixtures__/TweetSpiki.v2.json'
import { DataVersionError, NotOmikujiDataError, normalizeData } from './index'
import { DATA_VERSION } from '@/version'

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

describe('normalizeData: v2 -> 現行形式', () => {
  const { data, issues, migration } = normalizeData(clone(v2Sample))

  it('変換したことを migration で返す (通知は呼び出し側が行う)', () => {
    expect(migration).toEqual({ from: expect.any(Number), to: 3 })
    expect(migration!.from).toBeLessThan(3)
  })

  it('検証で除外・既定値に戻された項目がない', () => {
    expect(issues).toEqual([])
  })

  it('旧い v3 形式は読み込まない', () => {
    expect(() => normalizeData({ meta: { dataVersion: 3.000004 } })).toThrow(/beta/)
  })

  it('dataVersion が現行になる', () => {
    expect(data.meta.dataVersion).toBe(DATA_VERSION)
  })

  it('イベントとみくじ箱が移行される(destination が assets.mikuji を指す)', () => {
    const events = Object.values(data.events).flat()
    expect(events.length).toBeGreaterThan(0)
    for (const event of events) {
      const key = event.destination?.key ?? ''
      expect(data.assets.mikuji[key], `destination: ${key}`).toBeDefined()
    }
  })

  it('おみくじアイテムの scenarioKey が assets.scenarios を指し、steps は id キーの Record', () => {
    const items = Object.values(data.assets.mikuji).flatMap((box) => box.omikuji)
    const scenarioItems = items.filter((item) => item.kind === 'scenario')
    expect(scenarioItems.length).toBeGreaterThan(0)
    for (const item of scenarioItems) {
      expect(data.assets.scenarios[item.scenarioKey], `scenarioKey: ${item.scenarioKey}`).toBeDefined()
    }
    for (const scenario of Object.values(data.assets.scenarios)) {
      expect(Array.isArray(scenario.steps)).toBe(false)
      for (const [id, step] of Object.entries(scenario.steps)) expect(step.id).toBe(id)
    }
  })

  it('キャラクターが移行される', () => {
    expect(Object.keys(data.assets.characters)).toEqual(['spiki', 'spiki_r'])
  })
})

describe('normalizeData: 空データ', () => {
  it('サンプルキャラクターが補完される', () => {
    const { data, migration } = normalizeData(undefined, { allowEmpty: true })
    expect(Object.keys(data.assets.characters)).toEqual(['omiken'])
    expect(migration).toBeNull()
  })

  it('サンプルキャラクターの名前は、言語に依存しない "sample"', () => {
    const { data } = normalizeData(undefined, { allowEmpty: true })
    expect(data.assets.characters.omiken).toMatchObject({ name: 'sample', displayName: 'sample' })
  })
})

describe('normalizeData: おみくじデータではない入力', () => {
  it.each([undefined, null, 'text', {}, { events: {} }])('既定では NotOmikujiDataError を投げる: %j', (input) => {
    expect(() => normalizeData(input)).toThrow(NotOmikujiDataError)
  })

  it('allowEmpty なら、初期データにする', () => {
    expect(normalizeData({}, { allowEmpty: true }).data.meta.dataVersion).toBe(DATA_VERSION)
  })
})

describe('normalizeData: 新しすぎるデータ', () => {
  it('DataVersionError を投げる (画面の文言は呼び出し側が作る)', () => {
    const run = () => normalizeData({ meta: { dataVersion: DATA_VERSION + 1 } })
    expect(run).toThrow(DataVersionError)
    try {
      run()
    } catch (error) {
      expect(error).toMatchObject({ incomingVersion: DATA_VERSION + 1, appVersion: DATA_VERSION })
    }
  })

  it('現行のデータは、変換せず migration は null', () => {
    const { data } = normalizeData(undefined, { allowEmpty: true })
    expect(normalizeData(clone(data)).migration).toBeNull()
  })
})
