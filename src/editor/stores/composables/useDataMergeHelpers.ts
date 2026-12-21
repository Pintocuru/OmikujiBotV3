// src/editor/stores/composables/useDataMergeHelpers.ts
import type { OmikujiDataType, EventCategoryType, AssetCategoryType } from '@/types/OmikujiData'
import type { ImportMode } from '@/editor/types/helpers/types'
import { generateId } from '@/types/core'
import { sortByOrder } from '@/editor/helpers/sortByOrder'

// 実データ(配列 / Record)の型をカテゴリ名から引く
type EventsData = OmikujiDataType['events']
type AssetsData = OmikujiDataType['assets']
type EventCategoryData<C extends EventCategoryType> = EventsData[C]
type AssetCategoryData<C extends AssetCategoryType> = AssetsData[C]

const assertNever = (value: never): never => {
  throw new Error(`未対応のインポートモード: ${String(value)}`)
}

/**
 * イベントカテゴリごとのデータマージ処理
 */
export const mergeEventCategoryData = <C extends EventCategoryType>(
  currentItems: EventCategoryData<C>,
  importItems: EventCategoryData<C>,
  mode: ImportMode
): EventCategoryData<C> => {
  switch (mode) {
    case 'full-replace':
    case 'partial-replace':
      return importItems

    case 'partial-merge': {
      // events は id で識別するため、既存と重複する id は振り直す(同じデータを2回マージしても壊れない)
      const usedIds = new Set<string>((currentItems as ReadonlyArray<{ id: string }>).map((item) => item.id))
      const added = (importItems as ReadonlyArray<{ id: string }>).map((item) => {
        const id = usedIds.has(item.id) ? generateId() : item.id
        usedIds.add(id)
        return id === item.id ? item : { ...item, id }
      })
      return [...currentItems, ...added] as unknown as EventCategoryData<C>
    }

    default:
      return assertNever(mode)
  }
}

/**
 * アセットカテゴリごとのデータマージ処理
 */
export const mergeCategoryData = <C extends AssetCategoryType>(
  currentItems: AssetCategoryData<C>,
  importItems: AssetCategoryData<C>,
  mode: ImportMode
): AssetCategoryData<C> => {
  switch (mode) {
    case 'full-replace':
    case 'partial-replace':
      return importItems

    case 'partial-merge':
      // 同じ key がある場合はインポート側を優先し、order は既存 → 取り込みの順で 1 から振り直す
      // (両方のデータが order 1,2,3… を持つため、そのままだと並びが重複する)
      return renumberOrder({ ...currentItems, ...importItems }, currentItems) as unknown as AssetCategoryData<C>

    default:
      return assertNever(mode)
  }
}

/**
 * order を 1 始まりで振り直す
 * 並びは「既存にあった key を order 順 → 新しく入った key を order 順」(addAsset の maxOrder + 1 と整合)
 */
type OrderedRecord = Record<string, { order?: number }>

const renumberOrder = (merged: OrderedRecord, existing: object): OrderedRecord => {
  const entries = Object.entries(merged).map(([key, item]) => ({
    key,
    item,
    order: item.order,
    isNew: !(key in existing),
  }))
  const sorted = [
    ...sortByOrder(entries.filter((entry) => !entry.isNew)),
    ...sortByOrder(entries.filter((entry) => entry.isNew)),
  ]
  return Object.fromEntries(sorted.map(({ key, item }, index) => [key, { ...item, order: index + 1 }]))
}
