// src/common/migrations/index.test.ts
import { describe, expect, it, vi } from 'vitest'
import v2Sample from './__fixtures__/TweetSpiki.v2.json'
import { normalizeData } from './index'
import { DATA_VERSION } from '@/version'

vi.mock('@/common/Notice/notify', () => ({
  notify: { error: vi.fn(), warning: vi.fn(), success: vi.fn(), info: vi.fn() },
}))

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))

describe('normalizeData: v2 -> 現行形式', () => {
  const { data, issues } = normalizeData(clone(v2Sample))

  it('検証で除外・既定値に戻された項目がない', () => {
    expect(issues).toEqual([])
  })

  it('dataVersion が現行になる', () => {
    expect(data.meta.dataVersion).toBe(DATA_VERSION)
  })

  it('イベントとみくじ箱が移行される(mikujiKey が assets.mikuji を指す)', () => {
    const events = Object.values(data.events).flat()
    expect(events.length).toBeGreaterThan(0)
    for (const event of events) {
      expect(data.assets.mikuji[event.mikujiKey], `mikujiKey: ${event.mikujiKey}`).toBeDefined()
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
    const { data } = normalizeData(undefined)
    expect(Object.keys(data.assets.characters)).toEqual(['omiken'])
  })
})

describe('normalizeData: 新しすぎるデータ', () => {
  it('エラーを投げる', () => {
    expect(() => normalizeData({ meta: { dataVersion: DATA_VERSION + 1 } })).toThrow()
  })
})
