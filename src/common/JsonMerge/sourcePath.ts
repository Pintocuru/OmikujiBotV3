// src/common/JsonMerge/sourcePath.ts

/**
 * マージ元ファイル (jsonMerge.sourceFile) として許可するパスか
 * プリセット置き場の中の相対パスだけを許可する。絶対パスと、'..' を含む指定は
 * (結果が置き場の中に収まる場合も) 拒否する
 * ビルド (findJsonPath) とエディター (resolveSource) で同じ判定を使う
 */
export const isSafeSourcePath = (sourceFile: string): boolean => {
  if (sourceFile.includes('\0')) return false
  // 絶対パス (POSIX / Windows のドライブ・UNC)
  if (/^([/\\]|[A-Za-z]:)/.test(sourceFile)) return false
  return !sourceFile.split(/[/\\]/).includes('..')
}

/** パスを区切り ('/' と '\\' の両方) で分ける */
export const splitSourcePath = (path: string): string[] => path.split(/[/\\]/)

/** ファイル名の部分 (区切りは '/' と '\\' の両方。ビルドの path.basename は Windows で両方を扱う) */
export const sourceBasename = (path: string): string => splitSourcePath(path).pop() ?? ''

/**
 * 同名のファイルが複数あるときの優先順 (フォルダごとに名前順で、深さ優先)
 * ビルド (findJsonPath の再帰探索) も同じ順で探すので、エディターとビルドで同じファイルが選ばれる
 */
export const compareSourcePath = (a: string, b: string): number => {
  const as = splitSourcePath(a)
  const bs = splitSourcePath(b)
  const length = Math.min(as.length, bs.length)
  for (let i = 0; i < length; i++) {
    if (as[i] !== bs[i]) return as[i] < bs[i] ? -1 : 1
  }
  return as.length - bs.length
}

/** 置き場の外を指すマージ元パス (「見つからない」とは区別して、探索を打ち切る) */
export class UnsafeSourcePathError extends Error {
  constructor(sourceFile: string) {
    super(`Unsafe source path (must be a relative path inside the presets folder): ${sourceFile}`)
    this.name = 'UnsafeSourcePathError'
  }
}
