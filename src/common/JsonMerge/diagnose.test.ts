// src/common/JsonMerge/diagnose.test.ts
import { describe, expect, it } from 'vitest'
import { diagnoseMerge } from './diagnose'
import { eventItem, makeData } from './jsonMergeTestData'

describe('diagnoseMerge', () => {
  it('後のデータで上書きされる assets と、重複する events のキーを返す', () => {
    const a = makeData({ events: { comments: [eventItem('dup')] }, assets: { mikuji: { x: {}, only: {} } } })
    const b = makeData({ events: { comments: [eventItem('dup')] }, assets: { mikuji: { x: {} } } })

    expect(diagnoseMerge([a, b])).toEqual({ overwrittenAssets: ['mikuji/x'], duplicateEventKeys: ['comments/dup'] })
  })

  it('characters の上書きは数えない (最後のデータで統一する仕様のため)', () => {
    const a = makeData({ assets: { characters: { c: {} } } })
    const b = makeData({ assets: { characters: { c: {} } } })

    expect(diagnoseMerge([a, b]).overwrittenAssets).toEqual([])
  })
})
