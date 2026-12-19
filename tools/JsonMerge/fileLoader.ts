// tools/JsonMerge/fileLoader.ts
import fs from 'fs'
import path from 'path'
import { OmikujiDataType } from '@/types/OmikujiData'
import type { SourceLoader } from '@/common/JsonMerge/pipeline'
import { findJsonPathInRoots } from '../viteBuild/projectFactory/findJsonPath'

/**
 * ソースファイルをファイルシステムから読み込み、パースする
 */
export function loadSourceFile(sourceFile: string, jsonPathRoot: string): OmikujiDataType {
  const filePath = path.resolve(jsonPathRoot, sourceFile)

  try {
    const content = fs.readFileSync(filePath, 'utf-8')
    const jsonData = JSON.parse(content) as OmikujiDataType
    console.log(`[JsonMerge] Loaded source file: ${filePath}`)
    return jsonData
  } catch (error) {
    throw new Error(`Failed to load source file: ${filePath}`, { cause: error })
  }
}

/**
 * ビルド用のソース読み込み。jsonSearchRoots の順 (Product → 本家) で探す
 */
export function createFsSourceLoader(jsonSearchRoots: string[]): SourceLoader {
  const loader: SourceLoader = async (sourceFile) => {
    const { root, relativePath } = findJsonPathInRoots(jsonSearchRoots, sourceFile)
    return loadSourceFile(relativePath, root)
  }
  // 循環参照の検出用: 書き方が違っても (ファイル名だけ・フォルダつき)、同じファイルなら同じ値にする
  loader.identify = (sourceFile) => {
    const { root, relativePath } = findJsonPathInRoots(jsonSearchRoots, sourceFile)
    return fs.realpathSync.native(path.resolve(root, relativePath))
  }
  return loader
}
