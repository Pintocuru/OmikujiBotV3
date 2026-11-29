// tools/viteBuild/projectFactory/findJsonPath.ts
import fs from 'fs'
import path from 'path'
import { isSafeSourcePath, UnsafeSourcePathError } from '@/common/JsonMerge/sourcePath'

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
  const fullPath = findJsonPathRecursive(presetsRoot, fileName)
  if (!fullPath) {
    throw new Error(`JSON not found for template: ${templateName}`)
  }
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
      // 置き場の外を指す指定は、次の置き場を探さずに失敗させる
      if (error instanceof UnsafeSourcePathError) throw error
      // この置き場にはない。次の置き場を探す
    }
  }
  throw new Error(`JSON not found for template: ${templateName} (searched: ${presetsRoots.join(', ')})`)
}

/**
 * presets 以下を再帰的に探索し、<templateName>.json を探す
 */
function findJsonPathRecursive(root: string, targetFileName: string): string | null {
  const entries = fs.readdirSync(root, { withFileTypes: true })

  for (const entry of entries) {
    const fullPath = path.join(root, entry.name)

    if (entry.isDirectory()) {
      const result = findJsonPathRecursive(fullPath, targetFileName)
      if (result) return result
    } else if (entry.isFile() && entry.name === targetFileName) {
      return fullPath
    }
  }

  return null
}
