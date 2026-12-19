// tools/fileName/UpdateTsFiles.ts
import { promises as fs } from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

// 同時に開くファイル数の上限 (2000 ファイル近くを一度に開くと、環境によって EMFILE などで失敗するため)
const CONCURRENCY = 32

// モノレポ用
const TARGET_DIRS = ['products', 'packages', 'assets', 'src', 'tools', 'server']
const ROOT = path.resolve(__dirname, '../..')
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git'])

/** items を最大 limit 件ずつ並行して処理する */
async function runLimited<T>(items: T[], limit: number, task: (item: T) => Promise<void>): Promise<void> {
  let next = 0
  const worker = async () => {
    while (next < items.length) await task(items[next++])
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker))
}

async function getAllTargetFiles(dir: string): Promise<string[]> {
  let entries
  try {
    entries = await fs.readdir(dir, { withFileTypes: true })
  } catch {
    return []
  }

  const results = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name)

      if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : getAllTargetFiles(fullPath)

      if (
        entry.isFile() &&
        ((fullPath.endsWith('.ts') && !fullPath.endsWith('.d.ts')) ||
          fullPath.endsWith('.vue') ||
          fullPath.endsWith('.css'))
      ) {
        return [fullPath]
      }

      return []
    })
  )

  return results.flat()
}

async function processFile(filePath: string) {
  const relativePath = path.relative(ROOT, filePath).replace(/\\/g, '/')
  let content = await fs.readFile(filePath, 'utf-8')

  // BOM は保持する
  let bom = ''
  if (content.startsWith('\uFEFF')) {
    bom = '\uFEFF'
    content = content.slice(1)
  }

  const isTs = filePath.endsWith('.ts')
  const isCss = filePath.endsWith('.css')
  const header = isTs ? `// ${relativePath}` : isCss ? `/* ${relativePath} */` : `<!-- ${relativePath} -->`
  // 「既存のヘッダー行」だけを置き換え対象にする(任意のコメントを消さない)
  // スペースを含まず「/」を含む1語だけをヘッダーとみなす (日本語のフォルダ名も可。普通のコメントは消さない)
  const PATH = String.raw`\S*/\S+\.(?:ts|vue|css)`
  const headerPattern = isTs
    ? new RegExp(`^// ${PATH}$`)
    : isCss
      ? new RegExp(`^/\\* ${PATH} \\*/$`)
      : new RegExp(`^<!-- ${PATH} -->$`)

  const lines = content.split('\n')
  const eol = content.includes('\r\n') ? '\r' : '' // CRLF のファイルは行末の \r を保つ
  let changed = false

  if (headerPattern.test(lines[0]?.trim() ?? '')) {
    // ヘッダーが既にある → パスが同じなら何もしない
    if (lines[0].trim() !== header) {
      lines[0] = header + eol
      changed = true
    }
  } else {
    // ヘッダーがない → 挿入のみ(既存の1行目は消さない)
    lines.unshift(header + eol)
    changed = true
  }

  if (!changed) return // ← 実質変更なしは書き込まない

  const newContent = bom + lines.join('\n')
  if (newContent === bom + content) return // 念のため二重ガード

  await fs.writeFile(filePath, newContent, 'utf-8')
}

async function main() {
  const filesPerDir = await Promise.all(TARGET_DIRS.map((dir) => getAllTargetFiles(path.join(ROOT, dir))))
  const files = filesPerDir.flat()
  await runLimited(files, CONCURRENCY, processFile)
  console.log(`Processed ${files.length} files`)
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
