// src/common/JsonMerge/pipeline.ts
import { OmikujiDataType, JsonMergeSchema, eventCategory, assetCategory } from '@/types/OmikujiData'
import { applyOrderOffset } from './transforms'
import { applyRemapsWithHits, type RemapHits } from './remaps'
import { applyKeySuffix } from './keySuffix'
import { mergeOmikujiData } from './merger'
import { diagnoseMerge, type MergeDiagnosis } from './diagnose'

/**
 * ソースファイルの読み込み (ビルドは fs、エディターは API。置き場の探索もここに閉じ込める)
 */
export type SourceLoader = (sourceFile: string) => Promise<OmikujiDataType>

/** マージ元1件ぶんの結果 (プレビュー用) */
export interface MergeItemReport {
  index: number
  sourceFile: string
  /** 読み込み・変換に失敗したときのメッセージ (ビルドでも失敗する) */
  error?: string
  eventCount: number
  assetCount: number
  remapHits: RemapHits
}

export interface MergeReport {
  items: MergeItemReport[]
  main: { eventCount: number; assetCount: number }
  diagnosis: MergeDiagnosis
}

export const countEvents = (data: OmikujiDataType): number =>
  eventCategory.reduce((sum, category) => sum + (data.events[category]?.length ?? 0), 0)

export const countAssets = (data: OmikujiDataType): number =>
  assetCategory.reduce((sum, category) => sum + Object.keys(data.assets[category] ?? {}).length, 0)

export const createEmptyReport = (): MergeReport => ({
  items: [],
  main: { eventCount: 0, assetCount: 0 },
  diagnosis: { overwrittenAssets: [], duplicateEventKeys: [] },
})

/**
 * jsonMerge がある場合にマージ処理を実行 (ビルドとエディターのプレビューで共通)
 * - ビルド: report なし。失敗は例外にする
 * - プレビュー: report を渡すと、失敗したマージ元を記録して続行し、件数・診断も集める
 */
export async function processMerge(
  jsonData: OmikujiDataType,
  loadSource: SourceLoader,
  report?: MergeReport
): Promise<OmikujiDataType> {
  // ビルドは生の JSON を読むので、旧形式 (remaps) でも読めるようスキーマを通す
  const mergeItems = JsonMergeSchema.parse(jsonData.jsonMerge)

  // マージ設定がない場合はそのまま返す
  if (mergeItems.length === 0) return jsonData

  const dataToMerge: OmikujiDataType[] = []
  let orderOffset = 0

  // 各マージアイテムについて、ファイル読み込み→リマップ→接尾辞→再帰マージ→順序付与を実行
  for (const [index, mergeItem] of mergeItems.entries()) {
    try {
      // 1. ソースファイルを読み込む
      const sourceData = await loadSource(mergeItem.sourceFile)

      // 2. リマップ処理を適用（characterKey, iconKeyの置き換え）
      const { data: remappedData, hits } = applyRemapsWithHits(sourceData, mergeItem)

      // 3. 各キーに接尾辞を付与
      const suffixedData = applyKeySuffix(remappedData, mergeItem.keySuffix)

      // 4. 再帰的にマージ処理（ソースファイルにもjsonMergeがある場合）
      const processedSourceData = await processMerge(suffixedData, loadSource)

      // 5. orderに +100 * index を付与して競合を防止
      orderOffset += 100
      dataToMerge.push(applyOrderOffset(processedSourceData, orderOffset))

      report?.items.push({
        index,
        sourceFile: mergeItem.sourceFile,
        eventCount: countEvents(processedSourceData),
        assetCount: countAssets(processedSourceData),
        remapHits: hits,
      })
    } catch (error) {
      if (!report) throw error
      report.items.push({
        index,
        sourceFile: mergeItem.sourceFile,
        error: error instanceof Error ? error.message : String(error),
        eventCount: 0,
        assetCount: 0,
        remapHits: { characters: 0, icons: 0 },
      })
    }
  }

  // メインデータの order も最後にずらす
  const { jsonMerge: _jsonMerge, ...dataWithoutMerge } = jsonData
  const shiftedMainData = applyOrderOffset({ ...dataWithoutMerge, jsonMerge: [] }, orderOffset)
  const mainData = { ...shiftedMainData, jsonMerge: [] }
  dataToMerge.push(mainData)

  if (report) {
    report.main = { eventCount: countEvents(mainData), assetCount: countAssets(mainData) }
    report.diagnosis = diagnoseMerge(dataToMerge)
  }

  // すべてをマージ
  return mergeOmikujiData(...dataToMerge)
}
