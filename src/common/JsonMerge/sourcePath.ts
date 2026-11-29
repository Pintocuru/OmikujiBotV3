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

/** 置き場の外を指すマージ元パス (「見つからない」とは区別して、探索を打ち切る) */
export class UnsafeSourcePathError extends Error {
  constructor(sourceFile: string) {
    super(`Unsafe source path (must be a relative path inside the presets folder): ${sourceFile}`)
    this.name = 'UnsafeSourcePathError'
  }
}
