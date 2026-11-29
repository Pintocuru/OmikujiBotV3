// src/common/JsonMerge/diagnose.ts
import { OmikujiDataType, eventCategory, assetCategory } from '@/types/OmikujiData'

/** マージ結果の診断 (表示専用。マージ結果そのものは変えない) */
export interface MergeDiagnosis {
  /** 後のデータで上書きされる assets のキー ("scenarios/xxx")。上書きは仕様どおりで、情報として出す */
  overwrittenAssets: string[]
  /** events はキーを統合せず連結するため、同じキーが複数残る ("comments/xxx") */
  duplicateEventKeys: string[]
}

/**
 * mergeOmikujiData に渡すのと同じ配列から、上書き・重複するキーを調べる
 * characters は「最後のデータで統一」の仕様なので、上書きには数えない
 */
export function diagnoseMerge(dataArray: OmikujiDataType[]): MergeDiagnosis {
  const overwrittenAssets = new Set<string>()
  const seenAssets = new Set<string>()
  const eventKeyCount = new Map<string, number>()

  for (const data of dataArray) {
    for (const category of assetCategory) {
      if (category === 'characters') continue
      for (const key of Object.keys(data.assets[category] ?? {})) {
        const id = `${category}/${key}`
        if (seenAssets.has(id)) overwrittenAssets.add(id)
        seenAssets.add(id)
      }
    }
    for (const category of eventCategory) {
      for (const item of data.events[category] ?? []) {
        const id = `${category}/${item.key}`
        eventKeyCount.set(id, (eventKeyCount.get(id) ?? 0) + 1)
      }
    }
  }

  return {
    overwrittenAssets: [...overwrittenAssets],
    duplicateEventKeys: [...eventKeyCount].filter(([, count]) => count > 1).map(([id]) => id),
  }
}
