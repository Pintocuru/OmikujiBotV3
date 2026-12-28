// tools/i18nUsage/mainLeafKeyCount.ts
import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, rmSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

// main の辞書を一時 worktree で実際に import し、同じ flatten 処理で葉キー数を測る。
// 一時フォルダは node_modules/.cache 配下に作る。リポジトリ直下に作ると
// 削除失敗時に残骸が目立つし、OS の temp だと node_modules の解決が効かない。
export const getMainLeafKeyCount = (): number | null => {
  const cacheBase = resolve('node_modules/.cache')
  mkdirSync(cacheBase, { recursive: true })
  const tempPath = mkdtempSync(join(cacheBase, 'i18n-main-'))
  try {
    execFileSync('git', ['worktree', 'add', '--detach', tempPath, 'main'], { stdio: 'pipe' })
    const code = [
      "import { editorMessages } from './src/i18n/editor/index.ts'",
      'let count = 0',
      "const walk = (value) => { if (!value || typeof value !== 'object' || Array.isArray(value)) return; for (const child of Object.values(value)) { if (typeof child === 'string') count++; else walk(child) } }",
      'walk(editorMessages.ja)',
      'console.log(count)',
    ].join(';')
    const output = execFileSync(
      process.execPath,
      ['--import', pathToFileURL(resolve('node_modules/tsx/dist/loader.mjs')).href, '--input-type=module', '-e', code],
      {
        cwd: tempPath,
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    )
    const count = Number(output.trim().split(/\r?\n/).at(-1))
    return Number.isFinite(count) ? count : null
  } catch (error) {
    console.warn(
      '[i18n:usage] main 葉キー数の測定に失敗しました: ' + (error instanceof Error ? error.message : String(error))
    )
    return null
  } finally {
    // 後片付けの失敗でレポート生成まで落とさない。Windows ではファイルロックで
    // 削除に失敗することがあるため、リトライ付きで試し、ダメなら警告だけ出す。
    try {
      execFileSync('git', ['worktree', 'remove', '--force', tempPath], { stdio: 'pipe' })
    } catch {
      try {
        rmSync(tempPath, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 })
      } catch (error) {
        console.warn(
          '[i18n:usage] 一時フォルダを削除できませんでした: ' +
            tempPath +
            ' (' +
            (error instanceof Error ? error.message : String(error)) +
            ')'
        )
      }
    }
    try {
      execFileSync('git', ['worktree', 'prune'], { stdio: 'pipe' })
    } catch {
      // prune 失敗は致命的ではない
    }
  }
}
