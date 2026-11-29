// src/types/OmikujiData/common/JsonMergeType.ts
import { z } from 'zod'
import { BaseRecordSchema } from '@/types/core'
import { normalizedArray } from '@/types/core/ParsedDefault'

/**
 * アイコンキーの置き換え (元キャラには関係なく、全キャラの iconKey に配列の順で適用する)
 */
export const JsonMergeIconRemapSchema = z.object({
  fromKey: z.string().default('').catch(''),
  toKey: z.string().default('').catch(''),
})

const isRecord = (v: unknown): v is Record<string, unknown> => v !== null && typeof v === 'object' && !Array.isArray(v)
const isFilled = (v: unknown): v is string => typeof v === 'string' && v !== ''

/**
 * 旧形式 remaps (キャラとアイコンを1行にまとめていた配列) を、characterMap / iconRemaps に読み替える
 * (旧形式の JSON は書き換えずに読める。ビルド時も同じスキーマを通す)
 */
function migrateLegacyRemaps(raw: unknown): unknown {
  if (!isRecord(raw) || !Array.isArray(raw.remaps)) return raw

  const { remaps, ...rest } = raw
  const characterMap: Record<string, unknown> = isRecord(rest.characterMap) ? { ...rest.characterMap } : {}
  const iconRemaps: unknown[] = Array.isArray(rest.iconRemaps) ? [...rest.iconRemaps] : []

  for (const remap of remaps) {
    if (!isRecord(remap)) continue
    const { fromCharacterKey, toCharacterKey, fromIconKey, toIconKey } = remap
    // 同じ元キャラが複数あれば先に書かれたものを使う
    if (isFilled(fromCharacterKey) && isFilled(toCharacterKey) && !Object.hasOwn(characterMap, fromCharacterKey)) {
      characterMap[fromCharacterKey] = toCharacterKey
    }
    if (isFilled(fromIconKey) && isFilled(toIconKey)) iconRemaps.push({ fromKey: fromIconKey, toKey: toIconKey })
  }

  return { ...rest, characterMap, iconRemaps }
}

const JsonMergeItemBaseSchema = BaseRecordSchema.extend({
  sourceFile: z.string().default('').catch(''),
  keySuffix: z.string().default('').catch(''),
  // キャラクターキーの置き換え (元キー → 新キー。元キーは jsonMergeSourceCharacterKeys から選ぶ)
  characterMap: z.record(z.string(), z.string()).default({}).catch({}),
  iconRemaps: normalizedArray(JsonMergeIconRemapSchema, 'jsonMerge.iconRemaps'),
})

export const JsonMergeItemSchema = z.preprocess(migrateLegacyRemaps, JsonMergeItemBaseSchema)

// 不正な要素だけ除外して記録する(配列全体は消さない)
export const JsonMergeSchema = normalizedArray(JsonMergeItemSchema, 'jsonMerge')

export type JsonMergeType = z.infer<typeof JsonMergeSchema>
export type JsonMergeItemType = z.infer<typeof JsonMergeItemSchema>
export type JsonMergeIconRemapType = z.infer<typeof JsonMergeIconRemapSchema>
