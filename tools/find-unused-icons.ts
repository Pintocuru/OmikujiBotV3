// tools/find-unused-icons.ts

// src/common/LucideIcon/useLucideIcon.ts から使用されていないアイコンを検出するスクリプト
//
// 使用例:
//   npx tsx ./tools/find-unused-icons.ts
//   npx tsx ./tools/find-unused-icons.ts --fix  // 削除実行
import { existsSync, readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const MAP_FILE = 'src/common/LucideIcon/useLucideIcon.ts'
const ROOTS: readonly string[] = ['src', 'server', 'packages', 'products'] // JSON のプリセットも検索対象
const EXTS = /\.(ts|tsx|js|mjs|vue|json)$/
const KEEP: ReadonlySet<string> = new Set(['Package']) // resolver の既定値
const fix = process.argv.includes('--fix')

// Product だけで使うアイコンがあるため、未取得のまま削除すると壊れる
const productAvailable = existsSync('products/src')
if (!productAvailable) {
  if (fix) {
    console.error('Product (products/src) が未取得のため --fix は実行できません')
    process.exit(1)
  }
  console.warn('⚠️ Product が未取得です。Product だけで使うアイコンも未使用候補に含まれます')
}

// map からアイコン名を抽出
const src = readFileSync(MAP_FILE, 'utf8')
const start = src.indexOf('export const lucideIconMap')
const block = src.slice(src.indexOf('{', start), src.indexOf('} as const', start))
const names: string[] = [...block.matchAll(/^\s*([A-Za-z0-9_]+)\s*[:,]/gm)].map((m) => m[1])

// ファイル収集
const files: string[] = []
const walk = (dir: string): void => {
  for (const e of readdirSync(dir)) {
    if (e === 'node_modules' || e === 'dist' || e.startsWith('.')) continue
    const p = join(dir, e)
    if (statSync(p).isDirectory()) {
      walk(p)
    } else if (EXTS.test(e) && p !== MAP_FILE) {
      files.push(p)
    }
  }
}
for (const r of ROOTS) {
  try {
    walk(r)
  } catch {
    // ディレクトリが存在しない場合は無視
  }
}
const corpus = files.map((f) => readFileSync(f, 'utf8')).join('\n')

// 引用符つき文字列 'Name' / "Name" / `Name` として出現するか
const unused = names.filter((n) => !KEEP.has(n) && !new RegExp(`(['"\`])${n}\\1`).test(corpus))

console.log(`map: ${names.length} 個 / 未使用候補: ${unused.length} 個`)
for (const n of unused) console.log(' -', n)

if (fix && unused.length) {
  let out = src
  for (const n of unused) out = out.replace(new RegExp(`^[ \\t]*${n}[ \\t]*[:,].*\\n`, 'm'), '')
  writeFileSync(MAP_FILE, out)
  console.log('map から削除しました')
}
