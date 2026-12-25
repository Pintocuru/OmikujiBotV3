// src/types/OmikujiData/assets/PlaceholderSchema.ts
import { z } from 'zod'
import { AssetRecordSchema } from '@/types/core'
import { normalizedArray } from '@/types/core/ParsedDefault'

/**
 * WeightValueSchema: 重み付きのコンテンツオブジェクト
 * - condition: 評価ブロックの式。条件に合う値だけが抽選の対象になる(省略・空は「条件なし」)
 */
export const WeightValueSchema = z.object({
  weight: z.number().min(0).default(1).catch(1),
  content: z.string().default('').catch(''),
  condition: z.string().optional().catch(undefined),
})
export type WeightValueType = z.infer<typeof WeightValueSchema>

/**
 * WeightValuesArraySchema: 配列の要素を処理
 * - weight が 1 で条件も無いオブジェクトは string(content)に畳む(保存サイズを小さくするため)
 * - 条件(condition)が空のときは、キーごと取り除く
 * - 不正な要素だけ除外して記録する(配列全体は消さない)
 * - 値が無いとき(undefined)は、空の1件から始める
 */
export const WeightValuesArraySchema = normalizedArray(
  z.union([WeightValueSchema, z.string()]).transform((value): string | WeightValueType => {
    if (typeof value === 'string') return value
    const condition = value.condition?.trim()
    if (condition) return { weight: value.weight, content: value.content, condition }
    return value.weight === 1 ? value.content : { weight: value.weight, content: value.content }
  }),
  'assets.weightValues'
).default(() => [WeightValueSchema.parse({})])
export type WeightValuesArrayType = z.infer<typeof WeightValuesArraySchema>

/**
 * PlaceholderSchema
 */
export const PlaceholderSchema = AssetRecordSchema.extend({
  values: WeightValuesArraySchema,
})
export type PlaceholderType = z.infer<typeof PlaceholderSchema>

/**
 * PlaceholderValueType に修正する関数
 */
export function handleNormalizedValues(values: WeightValuesArrayType): WeightValueType[] {
  return values.map((item) => {
    if (typeof item === 'string') return { content: item, weight: 1 }
    else return { ...item, weight: item.weight ?? 1 }
  })
}
