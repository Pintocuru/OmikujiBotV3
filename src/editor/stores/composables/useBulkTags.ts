// src/editor/stores/composables/useBulkTags.ts
import type { Ref } from 'vue'
import type { AssetCategoryType, EventCategoryType, OmikujiDataType } from '@/types/OmikujiData'
import { eventCategory } from '@/types/OmikujiData'
import type { BaseRecordType } from '@/types/core'

export type TagTargetCategory =
  EventCategoryType | Extract<AssetCategoryType, 'characters' | 'mikuji' | 'scenarios' | 'placeholders'>
export type TagChange = { add?: string[]; remove?: string[] }

const isEventCategory = (category: TagTargetCategory): category is EventCategoryType =>
  (eventCategory as readonly string[]).includes(category)

/**
 * 同一カテゴリの複数項目へのタグ一括追加・削除。ids は events なら id、assets なら key
 */
export function useBulkTags(data: Ref<OmikujiDataType>, hasChanged: Ref<boolean>) {
  const bulkEditTags = (category: TagTargetCategory, ids: string[], { add = [], remove = [] }: TagChange) => {
    const records: BaseRecordType[] = isEventCategory(category)
      ? data.value.events[category]
      : Object.values(data.value.assets[category])
    const targets = new Set(ids)
    const added = add.map((tag) => tag.trim()).filter(Boolean)
    const updatedAt = new Date().toISOString()

    for (const record of records) {
      if (!targets.has(isEventCategory(category) ? record.id : record.key)) continue
      const next = [...new Set([...record.tags, ...added])].filter((tag) => !remove.includes(tag))
      if (next.length === record.tags.length && next.every((tag, i) => tag === record.tags[i])) continue
      record.tags = next
      record.updatedAt = updatedAt
      hasChanged.value = true
    }
  }

  return { bulkEditTags }
}
