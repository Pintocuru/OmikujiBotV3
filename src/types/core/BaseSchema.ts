// src/types/core/BaseSchema.ts
import { z } from 'zod'
import { nanoid } from 'nanoid'

/**
 * 基本のスキーマ
 */
export const generateId = () => nanoid()
export const idSchema = z.string().default(generateId).catch(generateId)
const dateSchema = z
  .string()
  .default(() => new Date().toISOString())
  .catch(() => new Date().toISOString())

export const BaseSchema = z.object({
  // 識別子
  id: idSchema, // ID
  key: idSchema, // 外部参照用キー
  // 基本情報
  name: z.string().default('').catch(''), // 名前
  description: z.string().default('').catch(''), // 説明
  // UI制御
  createdAt: dateSchema,
  updatedAt: dateSchema,
})
export type BaseTypes = z.infer<typeof BaseSchema>

/**
 * assets 共通
 */
export const AssetRecordSchema = BaseSchema.extend({
  order: z.number().min(0).default(0).catch(0), // UI表示時の並び順 (Record は順序を保証しないため)
  tags: z.array(z.string()).default([]).catch([]), // タグ
})

/**
 * events 共通 (並び順は配列が正)
 */
export const EventRecordSchema = BaseSchema.extend({
  isEnabled: z.boolean().default(true).catch(true), // 有効か(undefinedなら有効)
  tags: z.array(z.string()).default([]).catch([]), // タグ
})

/** エディターで assets / events を共通に扱うための型 */
export type BaseRecordType = BaseTypes & {
  tags: string[]
  order?: number // assets のみ
  isEnabled?: boolean // events のみ
}
