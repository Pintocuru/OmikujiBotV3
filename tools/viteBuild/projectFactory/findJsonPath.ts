// tools/viteBuild/projectFactory/findJsonPath.ts
import fs from 'fs'
import path from 'path'
import { isSafeSourcePath, UnsafeSourcePathError } from '@/common/JsonMerge/sourcePath'

/** 置き場にその JSON が無い (次の置き場を探してよい) ことを表すエラー */
class JsonNotFoundError extends Error {}

/**
 * presets/<templateName>.json を自動探索
 * templateName は presetsRoot の中の相対パスに限る (外へ出る指定は UnsafeSourcePathError)
 */
export function findJsonPath(presetsRoot: string, templateName: string): string {
  if (!isSafeSourcePath(templateName)) throw new UnsafeSourcePathError(templateName)

  // 1. まず「相対パスとして」そのまま試す
  const directPath = path.join(presetsRoot, templateName)
  if (fs.existsSync(directPath)) {
    assertInsideRoot(presetsRoot, directPath, templateName)
    return path.relative(presetsRoot, directPath).replace(/\\/g, '/')
  }

  // 2. ダメなら「ファイル名だけ」に落として再帰探索
  const fileName = path.basename(templateName)
  const found = findJsonPathRecursive(presetsRoot, fileName)
  if (found.length === 0) {
    throw new JsonNotFoundError(`JSON not found for template: ${templateName}`)
  }
  // 同名ファイルが複数あると、どれを使うかが readdir の順で決まってしまうため失敗させる
  if (found.length > 1) {
    const list = found.map((f) => path.relative(presetsRoot, f).replace(/\\/g, '/')).join(', ')
    throw new Error(`同名の JSON が複数あります: ${templateName} (${list})。フォルダつきで指定してください`)
  }
  const fullPath = found[0]
  assertInsideRoot(presetsRoot, fullPath, templateName)

  return path.relative(presetsRoot, fullPath).replace(/\\/g, '/')
}

/**
 * 実体 (symlink / junction を解決した後) が presetsRoot の中にあることを確認する
 */
function assertInsideRoot(presetsRoot: string, target: string, templateName: string): void {
  const relative = path.relative(fs.realpathSync(presetsRoot), fs.realpathSync(target))
  if (relative === '..' || relative.startsWith(`..${path.sep}`) || path.isAbsolute(relative)) {
    throw new UnsafeSourcePathError(templateName)
  }
}

/**
 * 複数の置き場を順に探し、最初に見つかったものを返す
 * (Product のメインは Product → 本家 の順。マージ元が本家にあるケースのため)
 * エディターの src/common/JsonMerge/resolveSource.ts と同じ規則にすること
 */
export function findJsonPathInRoots(
  presetsRoots: string[],
  templateName: string
): { root: string; relativePath: string } {
  for (const root of presetsRoots) {
    if (!fs.existsSync(root)) continue
    try {
      return { root, relativePath: findJsonPath(root, templateName) }
    } catch (error) {
      // 「この置き場にはない」ときだけ次の置き場を探す。
      // 置き場の外を指す指定・同名ファイルの重複・権限エラーなどは、そのまま失敗させる
      if (!(error instanceof JsonNotFoundError)) throw error
    }
  }
  throw new Error(`JSON not found for template: ${templateName} (searched: ${presetsRoots.join(', ')})`)
}

/**
 * presets 以下を再帰的に探索し、<targetFileName> と同名のファイルをすべて返す
 */
function findJsonPathRecursive(root: string, targetFileName: string): string[] {
  const results: string[] = []

  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    const fullPath = path.join(root, entry.name)

    if (entry.isDirectory()) {
      results.push(...findJsonPathRecursive(fullPath, targetFileName))
    } else if (entry.isFile() && entry.name === targetFileName) {
      results.push(fullPath)
    }
  }

  return results
}
