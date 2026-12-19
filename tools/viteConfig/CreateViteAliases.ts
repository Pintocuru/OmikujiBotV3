// tools/viteConfig/CreateViteAliases.ts
import fs from 'fs'
import path from 'path'
import ts from 'typescript'

// tsconfig.json は JSONC (コメント・末尾カンマ可) なので、JSON.parse や JSON の import ではなく TypeScript の読み込み処理を使う
function readTsconfigPaths(baseDir: string): Record<string, string[]> | undefined {
  const file = path.resolve(baseDir, 'tsconfig.json')
  const { config, error } = ts.parseConfigFileTextToJson(file, fs.readFileSync(file, 'utf-8'))
  if (error)
    throw new Error(`[Aliases] tsconfig.json を読めません: ${ts.flattenDiagnosticMessageText(error.messageText, '\n')}`)
  return config?.compilerOptions?.paths
}

// tsconfig.json の paths をVite の resolve.alias 形式に変換する関数
export function createViteAliases(baseDir: string): Record<string, string> {
  const aliases: Record<string, string> = {}
  const paths = readTsconfigPaths(baseDir)

  // paths が存在しない場合は空のオブジェクトを返す
  if (!paths) return aliases

  // tsconfig.json のパスをVite の形式に変換
  for (const [alias, targets] of Object.entries(paths)) {
    const value = targets[0]
    const key = alias.replace('/*', '')

    // Product サブモジュールが未初期化の場合は @product を登録しない
    if (key === '@product') {
      const productsDir = path.resolve(baseDir, value.replace('/*', ''))
      if (!fs.existsSync(productsDir)) continue
    }

    // `/*` を取り除き、`path.resolve` で絶対パスに変換
    aliases[key] = path.resolve(baseDir, value.replace('/*', ''))
  }

  return aliases
}
