// tools/viteConfig/CreateViteAliases.ts
import fs from 'fs'
import path from 'path'
import tsconfig from '../../tsconfig.json'

// 環境変数 OMIKUJI_STANDALONE=1 で強制的に Product なし(単体)モードにする
const isStandalone = process.env.OMIKUJI_STANDALONE === '1'

// tsconfig.json の paths をVite の resolve.alias 形式に変換する関数
export function createViteAliases(baseDir: string): Record<string, string> {
  const aliases: Record<string, string> = {}
  const paths = tsconfig.compilerOptions.paths

  // paths が存在しない場合は空のオブジェクトを返す
  if (!paths) return aliases

  // tsconfig.json のパスをVite の形式に変換
  type PathsType = typeof tsconfig.compilerOptions.paths
  for (const alias of Object.keys(paths) as (keyof PathsType)[]) {
    const value = paths[alias][0]
    const key = alias.replace('/*', '')

    // Product サブモジュールが未初期化、または単体モードの場合は @product を登録しない
    if (key === '@product') {
      if (isStandalone) continue
      const productsDir = path.resolve(baseDir, value.replace('/*', ''))
      if (!fs.existsSync(productsDir)) continue
    }

    // `/*` を取り除き、`path.resolve` で絶対パスに変換
    aliases[key] = path.resolve(baseDir, value.replace('/*', ''))
  }

  return aliases
}
