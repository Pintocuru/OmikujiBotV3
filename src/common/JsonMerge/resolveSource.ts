// src/common/JsonMerge/resolveSource.ts
import type { PresetScope } from '@server/api/actions'
import { compareSourcePath, isSafeSourcePath, sourceBasename, splitSourcePath } from './sourcePath'

/**
 * マージ元ファイルの置き場の解決 (エディター側)
 * ビルド (tools/viteBuild/projectFactory/findJsonPath.ts の findJsonPathInRoots) と同じ規則:
 *  - Product のメイン: Product → 本家 の順に探す
 *  - 本家のメイン: 本家だけ
 *  - 置き場ごとに「パスそのまま」→「ファイル名だけで再帰探索」の順
 */
export type FilesByScope = Record<PresetScope, string[]>

/** メインの置き場から、探す順の置き場を返す */
export const searchScopesOf = (mainScope: PresetScope): PresetScope[] =>
  mainScope === 'product' ? ['product', 'data'] : ['data']


/** 1つの置き場の中で、sourceFile に当たるファイル名 (なければ null) */
export function findInScope(sourceFile: string, files: string[]): string | null {
  if (!sourceFile) return null
  // ビルドと同じく、置き場の外へ出る指定 ('..' や絶対パス) は解決しない (ビルドではエラーになる)
  if (!isSafeSourcePath(sourceFile)) return null
  // '\\' 区切りの指定も、ビルド (Windows) と同じく通す
  const normalized = splitSourcePath(sourceFile).join('/')
  if (files.includes(normalized)) return normalized
  // 同名が複数あるときは、ビルドの再帰探索と同じ順で、先に見つかるものを選ぶ
  const base = sourceBasename(sourceFile)
  return files.filter((file) => sourceBasename(file) === base).sort(compareSourcePath)[0] ?? null
}

export interface ResolvedSource {
  scope: PresetScope
  /** 置き場の中での実際のファイル名 */
  name: string
}

/** sourceFile がビルドでどの置き場のどのファイルになるか (見つからなければ null) */
export function resolveSource(
  sourceFile: string,
  searchScopes: PresetScope[],
  filesByScope: FilesByScope
): ResolvedSource | null {
  for (const scope of searchScopes) {
    const name = findInScope(sourceFile, filesByScope[scope])
    if (name) return { scope, name }
  }
  return null
}

export interface SourceCandidate {
  scope: PresetScope
  name: string
}

/**
 * select に出す候補 (探す順)。次のものは除く
 *  - メイン自身 (自分を取り込むと、ビルドが再帰し続ける)
 *  - 先に探す置き場に同名のファイルがあって、ビルドでは選ばれないもの
 */
export function listSourceCandidates(
  searchScopes: PresetScope[],
  filesByScope: FilesByScope,
  main: { scope: PresetScope; name: string } | null
): SourceCandidate[] {
  const candidates: SourceCandidate[] = []
  for (const scope of searchScopes) {
    for (const name of filesByScope[scope]) {
      if (main && main.scope === scope && main.name === name) continue
      if (resolveSource(name, searchScopes, filesByScope)?.scope !== scope) continue
      candidates.push({ scope, name })
    }
  }
  return candidates
}
