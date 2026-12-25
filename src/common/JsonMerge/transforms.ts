// src/common/JsonMerge/transforms.ts
import { assetCategory } from '@/types/OmikujiData'
import type { OmikujiDataType } from '@/types/OmikujiData/'

type Ordered = { order: number }

/**
 * assets(Record)内のすべてのアイテムの order にオフセットを加算 (events は配列順が正)
 */
export function applyOrderOffset(data: OmikujiDataType, offset: number): OmikujiDataType {
  const shift = <T extends Ordered>(item: T): T => ({ ...item, order: (item.order ?? 0) + offset })

  const assets = Object.fromEntries(
    assetCategory.map((category) => [
      category,
      Object.fromEntries(Object.entries(data.assets?.[category] ?? {}).map(([key, item]) => [key, shift(item)])),
    ])
  ) as OmikujiDataType['assets']

  return { ...data, assets }
}
