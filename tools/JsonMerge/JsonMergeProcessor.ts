// tools/JsonMerge/JsonMergeProcessor.ts
import { OmikujiDataType } from '@/types/OmikujiData'
import { processMerge } from '@/common/JsonMerge/pipeline'
import { createFsSourceLoader } from './fileLoader'
import { pruneUnusedUiSettings } from '@/common/UnusedUiSettings'

/**
 * ビルド用の最終組み立て: マージ → 余計な UI 設定の除去
 * (processMerge は再帰するので、掃除はマージ完了後に1回だけ行う)
 * jsonSearchRoots: マージ元を探す置き場 (先に書いたものが優先)
 */
export async function assembleBuildJson(
  jsonData: OmikujiDataType,
  jsonSearchRoots: string[]
): Promise<OmikujiDataType> {
  const merged = await processMerge(jsonData, createFsSourceLoader(jsonSearchRoots))
  return pruneUnusedUiSettings(merged)
}
