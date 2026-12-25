// src/editor/helpers/JsonEditor/jsonEditCore.ts
// カテゴリ単位のJSON直接編集の中核(UI・store に依存しない純粋な関数)。
// 読み込み時と同じ正規化スキーマで検証し、除外・既定値への置き換えが1件でもあれば「反映不可」にする。
import type { z } from 'zod'
import {
  AssetCategorySchema,
  EventCategorySchema,
  assetCategory,
  eventCategory,
  type DataCategoryType,
  type OmikujiDataType,
} from '@/types/OmikujiData'
import { generateId } from '@/types/core/BaseSchema'
import { collectParseIssues } from '@/types/core/ParseIssues'

export type JsonEditIssue = {
  /** 場所の表示(例: 「3番目」「spring > values」)。全体の問題は空 */
  where: string
  message: string
}

export type JsonEditSummary = {
  before: number
  after: number
  added: number
  removed: number
  changed: number
}

export type JsonEditValue = unknown[] | Record<string, unknown>

export type JsonEditResult =
  { ok: true; value: JsonEditValue; summary: JsonEditSummary } | { ok: false; issues: JsonEditIssue[] }

const isEventCategory = (category: DataCategoryType): boolean => (eventCategory as readonly string[]).includes(category)

export const isAssetJsonCategory = (category: DataCategoryType): boolean =>
  (assetCategory as readonly string[]).includes(category)

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  v !== null && typeof v === 'object' && !Array.isArray(v)

/** 現在のカテゴリのデータ(Events は配列、Assets は Record) */
export const getCategoryValue = (data: OmikujiDataType, category: DataCategoryType): JsonEditValue =>
  isEventCategory(category)
    ? (data.events as unknown as Record<string, unknown[]>)[category]
    : (data.assets as unknown as Record<string, Record<string, unknown>>)[category]

/** 指定の key(Events は id)の項目があるか */
export const hasCategoryItem = (data: OmikujiDataType, category: DataCategoryType, key: string): boolean => {
  const value = getCategoryValue(data, category)
  return Array.isArray(value) ? value.some((item) => (item as { id?: string }).id === key) : key in value
}

/** エディターに出すテキスト(インデント2スペース) */
export const formatJson = (value: unknown): string => JSON.stringify(value, null, 2)

/** JSON.parse の失敗を、行・桁つきの文言にする */
const describeSyntaxError = (text: string, error: unknown): string => {
  const message = error instanceof Error ? error.message : String(error)
  const position = /position (\d+)/.exec(message)
  if (!position) return message
  const before = text.slice(0, Number(position[1]))
  const line = before.split('\n').length
  const column = before.length - before.lastIndexOf('\n')
  return `${message}(${line}行目 ${column}桁目)`
}

/**
 * 比較用の文字列。createdAt / updatedAt は、省略すると検証のたびに現在時刻になるため無視する
 */
const fingerprint = (item: unknown): string =>
  JSON.stringify(item, (key, v) => (key === 'createdAt' || key === 'updatedAt' ? undefined : v))

const itemsByKey = (value: JsonEditValue): Map<string, string> => {
  const map = new Map<string, string>()
  if (Array.isArray(value)) {
    for (const item of value) map.set(String((item as { id?: string }).id), fingerprint(item))
  } else {
    for (const [key, item] of Object.entries(value)) map.set(key, fingerprint(item))
  }
  return map
}

export const summarizeChange = (current: JsonEditValue, next: JsonEditValue): JsonEditSummary => {
  const before = itemsByKey(current)
  const after = itemsByKey(next)
  let added = 0
  let changed = 0
  for (const [key, print] of after) {
    if (!before.has(key)) added++
    else if (before.get(key) !== print) changed++
  }
  const removed = [...before.keys()].filter((key) => !after.has(key)).length
  return { before: before.size, after: after.size, added, removed, changed }
}

/**
 * 生成AIが省きがちな値を補う(入力は書き換えない)
 * - Assets: key が無い項目は、Record のキーを key にする
 * (id・createdAt・updatedAt・order(assets)・isEnabled(events) は、省略するとスキーマの既定値になる)
 */
const prefillAssets = (raw: Record<string, unknown>): Record<string, unknown> => {
  const out: Record<string, unknown> = {}
  for (const [recordKey, item] of Object.entries(raw)) {
    if (!isPlainObject(item)) {
      out[recordKey] = item
      continue
    }
    out[recordKey] = { ...item, key: item.key ?? recordKey }
  }
  return out
}

/**
 * カテゴリのJSONテキストを検証する。ok のときだけ value を反映してよい
 */
export const validateCategoryJson = (
  category: DataCategoryType,
  text: string,
  data: OmikujiDataType
): JsonEditResult => {
  let raw: unknown
  try {
    raw = JSON.parse(text)
  } catch (error) {
    return { ok: false, issues: [{ where: '', message: `JSON として読めません: ${describeSyntaxError(text, error)}` }] }
  }

  const isEvent = isEventCategory(category)
  if (isEvent ? !Array.isArray(raw) : !isPlainObject(raw)) {
    const expected = isEvent ? '配列( [ ... ] )' : 'オブジェクト( { ... } )'
    return { ok: false, issues: [{ where: '', message: `このカテゴリは ${expected} で書いてください` }] }
  }

  // 形の確認(スキーマの前に見る。スキーマ側は不正な項目を黙って除外するため)
  // Events の id は、反映時にすべて振り直すので重複していても構わない
  const shapeIssues: JsonEditIssue[] = []
  if (!Array.isArray(raw)) {
    for (const [recordKey, item] of Object.entries(raw as Record<string, unknown>)) {
      if (isPlainObject(item) && typeof item.key === 'string' && item.key !== recordKey) {
        shapeIssues.push({ where: recordKey, message: `key「${item.key}」がキー「${recordKey}」と一致しません` })
      }
    }
  }
  if (shapeIssues.length > 0) return { ok: false, issues: shapeIssues }

  // 読み込み時と同じ正規化スキーマ。除外・既定値への置き換えは issues で受ける
  const schema = (isEvent ? EventCategorySchema.shape : AssetCategorySchema.shape) as unknown as Record<
    string,
    z.ZodType
  >
  const input = isEvent ? raw : prefillAssets(raw as Record<string, unknown>)
  const { data: value, issues } = collectParseIssues(() => schema[category].parse(input) as JsonEditValue)

  if (issues.length > 0) {
    return {
      ok: false,
      issues: issues.map((issue) => {
        const path = [...issue.path, ...(issue.key === '' ? [] : [issue.key])]
        const where = path.map((p) => (typeof p === 'number' ? `${p + 1}番目` : p)).join(' > ')
        const action = issue.action === 'dropped' ? '反映できない項目' : '不正な値'
        return { where, message: `${action}: ${issue.reason}` }
      }),
    }
  }

  return { ok: true, value, summary: summarizeChange(getCategoryValue(data, category), value) }
}

/**
 * 反映する値の id をすべて新しい値にする(最上位の項目だけ。入れ子の id は触らない)
 * id は項目の参照に使われないので、コピペで同じ id が混ざっても問題が起きないようにする
 */
export const reissueIds = (value: JsonEditValue): JsonEditValue => {
  if (Array.isArray(value)) return value.map((item) => ({ ...(item as object), id: generateId() }))
  return Object.fromEntries(
    Object.entries(value).map(([key, item]) => [key, { ...(item as object), id: generateId() }])
  )
}
