// src/types/OmikujiData/events/SpreadsheetsTriggerSchema.ts
import { z } from 'zod'

const column = (initial: number) => z.number().int().min(0).max(200).default(initial).catch(initial)

export const SpreadsheetsTriggerSchema = z.object({
  url: z.string().default('').catch(''),
  sheetName: z.string().default('').catch(''),
  // <<sheet1>>〜<<sheet5>> に入れる列番号 (A列=1、0は未使用)
  column1: column(2), // Google フォームの回答は、1列目がタイムスタンプ
  column2: column(0),
  column3: column(0),
  column4: column(0),
  column5: column(0),
})
export type SpreadsheetsTriggerType = z.infer<typeof SpreadsheetsTriggerSchema>
