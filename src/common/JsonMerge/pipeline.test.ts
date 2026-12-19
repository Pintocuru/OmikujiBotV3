// src/common/JsonMerge/pipeline.test.ts
import { describe, expect, it } from 'vitest'
import { createEmptyReport, JsonMergeCycleError, processMerge, type SourceLoader } from './pipeline'
import { eventItem, makeData } from './jsonMergeTestData'
import type { OmikujiDataType } from '@/types/OmikujiData'

const withMerge = (files: string[], overrides: Parameters<typeof makeData>[0] = {}) =>
  makeData({ ...overrides, jsonMerge: files.map((sourceFile) => ({ sourceFile })) })

const loaderOf =
  (files: Record<string, OmikujiDataType>): SourceLoader =>
  async (sourceFile) => {
    const data = files[sourceFile]
    if (!data) throw new Error(`not found: ${sourceFile}`)
    return data
  }

describe('processMerge', () => {
  it('jsonMerge が無ければ、そのまま返す', async () => {
    const main = makeData()
    expect(await processMerge(main, loaderOf({}))).toBe(main)
  })

  it('マージ元の events を、メインの前に連結する', async () => {
    const main = withMerge(['a.json'], { events: { comments: [eventItem('main')] } })
    const a = makeData({ events: { comments: [eventItem('fromA')] } })

    const merged = await processMerge(main, loaderOf({ 'a.json': a }))

    expect(merged.events.comments.map((e) => e.key)).toEqual(['fromA', 'main'])
  })

  it('マージ元ごとに order をずらす (1 つ目 +100、2 つ目 +200)', async () => {
    const main = withMerge(['a.json', 'b.json'])
    const a = makeData({ events: { comments: [eventItem('a', { order: 1 })] } })
    const b = makeData({ events: { comments: [eventItem('b', { order: 1 })] } })

    const merged = await processMerge(main, loaderOf({ 'a.json': a, 'b.json': b }))

    const orderOf = (key: string) => merged.events.comments.find((e) => e.key === key)?.order
    expect(orderOf('a')).toBe(101)
    expect(orderOf('b')).toBe(201)
  })

  it('循環参照 (A → B → A) は JsonMergeCycleError にする', async () => {
    const main = withMerge(['a.json'])
    const files = { 'a.json': withMerge(['b.json']), 'b.json': withMerge(['a.json']) }

    await expect(processMerge(main, loaderOf(files))).rejects.toBeInstanceOf(JsonMergeCycleError)
  })

  it('同じファイルを別の枝から 2 回使うのは循環ではない', async () => {
    const shared = makeData({ events: { comments: [eventItem('shared')] } })
    const main = withMerge(['a.json', 'b.json'])
    const files = { 'a.json': withMerge(['shared.json']), 'b.json': withMerge(['shared.json']), 'shared.json': shared }

    await expect(processMerge(main, loaderOf(files))).resolves.toBeTruthy()
  })

  it('report を渡すと、失敗したマージ元を記録して続行する (ビルドでは例外になる)', async () => {
    const main = withMerge(['missing.json', 'a.json'])
    const files = { 'a.json': makeData({ events: { comments: [eventItem('a')] } }) }

    await expect(processMerge(main, loaderOf(files))).rejects.toThrow('not found')

    const report = createEmptyReport()
    const merged = await processMerge(main, loaderOf(files), report)

    expect(report.items[0].error).toContain('not found')
    expect(report.items[1]).toMatchObject({ sourceFile: 'a.json', eventCount: 1 })
    expect(merged.events.comments.map((e) => e.key)).toEqual(['a'])
  })
})
