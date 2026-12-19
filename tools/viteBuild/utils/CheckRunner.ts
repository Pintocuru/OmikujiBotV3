// tools/viteBuild/utils/CheckRunner.ts
import crypto from 'crypto'
import fs from 'fs'
import path from 'path'
import { execSync } from 'child_process'

/** ビルド前に通すチェック */
export const CHECKS = [
  { name: 'vue-tsc', command: 'npx vue-tsc --noEmit' },
  { name: 'depcruise', command: 'npx depcruise src --config tools/depcruise/dependency-cruiser.config.ts' },
] as const

export type CheckName = (typeof CHECKS)[number]['name']

/** 成功したチェックの記録先 (node_modules 配下なので git 管理外) */
const CACHE_PATH = 'node_modules/.cache/omikuji-build-checks.json'

/** チェック結果に影響するものだけを対象にする (vue-tsc の include と同じ範囲 + 設定ファイル) */
const SOURCE_DIRS = ['src', 'packages', 'server', 'tools', 'products']
const ROOT_FILES = ['tsconfig.json', 'package-lock.json']
const EXTENSIONS = new Set(['.ts', '.vue', '.json'])
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'archives', '.git'])
/** ビルド対象の選択だけを書くファイル。毎回変わるのでハッシュに含めない (型チェックは他のファイルが変わらなければ結果が同じ) */
const IGNORED_FILES = new Set(['packages/index.ts'])

const collectFiles = (dir: string, out: string[]) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!SKIP_DIRS.has(entry.name)) collectFiles(path.join(dir, entry.name), out)
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      out.push(path.join(dir, entry.name))
    }
  }
}

/** 対象ファイルのパスと中身から 1 つのハッシュを作る */
const hashSources = (root: string): string => {
  const files: string[] = []
  for (const dir of SOURCE_DIRS) {
    const abs = path.join(root, dir)
    if (fs.existsSync(abs)) collectFiles(abs, files)
  }
  for (const name of ROOT_FILES) {
    const abs = path.join(root, name)
    if (fs.existsSync(abs)) files.push(abs)
  }
  // ルート直下の *.ts (vue-tsc の include に含まれる)
  for (const entry of fs.readdirSync(root, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.ts')) files.push(path.join(root, entry.name))
  }

  const hash = crypto.createHash('sha256')
  for (const file of files.sort()) {
    const relative = path.relative(root, file).replace(/\\/g, '/')
    if (IGNORED_FILES.has(relative)) continue
    hash.update(relative)
    hash.update(fs.readFileSync(file))
  }
  return hash.digest('hex')
}

const readCache = (file: string): Partial<Record<CheckName, string>> => {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'))
  } catch {
    return {}
  }
}

/**
 * チェック成功を記録する (ビルド外で実行した tsc 等の成功を、ビルド前チェックのキャッシュへ反映する)
 * sourceHash は「チェックを始める前」のハッシュを渡すこと (実行中に編集されたソースを検査済みとして記録しないため)
 */
export function markCheckPassed(projectRoot: string, name: CheckName, sourceHash: string) {
  const cacheFile = path.join(projectRoot, CACHE_PATH)
  const cache = readCache(cacheFile)
  cache[name] = sourceHash
  fs.mkdirSync(path.dirname(cacheFile), { recursive: true })
  fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2))
}

/** 現在のソースのハッシュ (チェックを始める前に取り、成功時に markCheckPassed へ渡す) */
export function currentSourceHash(projectRoot: string): string {
  return hashSources(projectRoot)
}

/** 前回成功時からソースが変わっていなければ true */
export function isCheckPassed(projectRoot: string, name: CheckName, sourceHash = hashSources(projectRoot)): boolean {
  const cache = readCache(path.join(projectRoot, CACHE_PATH))
  return cache[name] === sourceHash
}

/**
 * ビルド前チェック (vue-tsc / depcruise) を実行する
 * - 前回成功したときからソースが変わっていないチェックは飛ばす
 * - 失敗時は throw (記録は成功したチェックだけ更新する)
 */
export function runPreBuildChecks(projectRoot: string, options: { force?: boolean } = {}) {
  const cacheFile = path.join(projectRoot, CACHE_PATH)
  const cache = options.force ? {} : readCache(cacheFile)
  const current = hashSources(projectRoot)

  for (const { name, command } of CHECKS) {
    if (cache[name] === current) {
      console.log(`⏭️ ${name}: 前回成功時から変更なし (スキップ)`)
      continue
    }
    console.log(`🔍 ${name} を実行中...`)
    execSync(command, { stdio: 'inherit', cwd: projectRoot })

    // 成功したらすぐ記録する (次のチェックで失敗しても、通ったものは再実行しない)
    cache[name] = current
    fs.mkdirSync(path.dirname(cacheFile), { recursive: true })
    fs.writeFileSync(cacheFile, JSON.stringify(cache, null, 2))
  }
}
