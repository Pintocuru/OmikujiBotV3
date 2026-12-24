// src/generator/scripts/EventProcess/SpreadsheetEvaluator.ts
import type { SpreadsheetsTriggerType } from '@/types/OmikujiData'

/**
 * 行数の増加から、新着行を返す
 * previousCount が null (最初の取得) と、行が減ったときは、覚えるだけ
 */
export function pickNewRows(previousCount: number | null, rows: readonly string[][]): string[][] {
  return previousCount === null ? [] : rows.slice(previousCount)
}

/** 指定した列番号(1始まり。0は未使用)の値を取り出す */
export function extractSheetValues(row: readonly string[], trigger: SpreadsheetsTriggerType) {
  const pick = (column: number) => (column > 0 ? (row[column - 1] ?? '') : '')
  return {
    sheet1: pick(trigger.column1),
    sheet2: pick(trigger.column2),
    sheet3: pick(trigger.column3),
    sheet4: pick(trigger.column4),
    sheet5: pick(trigger.column5),
  }
}
