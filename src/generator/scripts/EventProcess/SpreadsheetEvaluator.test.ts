// src/generator/scripts/EventProcess/SpreadsheetEvaluator.test.ts
import { describe, expect, it } from 'vitest'
import { SpreadsheetsTriggerSchema } from '@/types/OmikujiData'
import { buildSheetRequestUrl, parseSheetResponse, SheetError } from '@/common/GoogleSheet/googleSheet'
import { extractSheetValues, pickNewRows } from './SpreadsheetEvaluator'

const id = 'abcdefghijklmnopqrstuvwxyz123456'

describe('SpreadsheetEvaluator', () => {
  it('初回と行の減少では発火せず、増えた分を返す', () => {
    expect(pickNewRows(null, [['a']])).toEqual([])
    expect(pickNewRows(2, [['a']])).toEqual([])
    expect(pickNewRows(1, [['a'], ['b'], ['c']])).toEqual([['b'], ['c']])
  })

  it('列番号で値を取り出す', () => {
    const trigger = SpreadsheetsTriggerSchema.parse({ column1: 2, column2: 9 })
    expect(extractSheetValues(['時刻', '名前'], trigger)).toMatchObject({ sheet1: '名前', sheet2: '', sheet3: '' })
  })
})

describe('googleSheet', () => {
  it('URL から ID と gid を取り出し、シート名を優先する', () => {
    const url = `https://docs.google.com/spreadsheets/d/${id}/edit#gid=12`
    expect(buildSheetRequestUrl({ url, sheetName: '' })).toContain(`/d/${id}/gviz/tq?`)
    expect(buildSheetRequestUrl({ url, sheetName: '' })).toContain('gid=12')
    expect(buildSheetRequestUrl({ url, sheetName: '回答' })).not.toContain('gid=')
    expect(buildSheetRequestUrl({ url: 'https://example.com', sheetName: '' })).toBeNull()
  })

  it('応答を行にし、末尾の空行を除く', () => {
    const body = { status: 'ok', table: { rows: [{ c: [{ v: 1, f: '1件' }, null] }, { c: [null, null] }] } }
    expect(parseSheetResponse(`/*O_o*/\ngoogle.visualization.Query.setResponse(${JSON.stringify(body)});`)).toEqual([
      ['1件', ''],
    ])
    expect(() => parseSheetResponse('<html></html>')).toThrow(SheetError)
  })
})
