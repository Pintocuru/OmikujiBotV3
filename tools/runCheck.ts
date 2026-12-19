// tools/runCheck.ts
import { execSync } from 'node:child_process'
import {
  CHECKS,
  currentSourceHash,
  isCheckPassed,
  markCheckPassed,
  type CheckName,
} from './viteBuild/utils/CheckRunner'

// チェック (vue-tsc / depcruise) を1件実行し、成功したらビルド前チェックのキャッシュへ記録する。
// 前回成功時からソースが変わっていなければ再実行しない (--force で強制実行)。
// これで fix → check → build の流れでも各チェックは合計1回で済む。
const name = process.argv[2] as CheckName | undefined
const check = CHECKS.find((c) => c.name === name)
if (!check) {
  console.error(`使い方: tsx tools/runCheck.ts <${CHECKS.map((c) => c.name).join(' | ')}> [--force]`)
  process.exit(1)
}
const force = process.argv.includes('--force')
// チェック中に編集されても未検査の内容を記録しないよう、ハッシュは実行前に取る
const sourceHash = currentSourceHash(process.cwd())
if (!force && isCheckPassed(process.cwd(), check.name, sourceHash)) {
  console.log(`⏭️ ${check.name}: 前回成功時から変更なし (スキップ)`)
  process.exit(0)
}
try {
  execSync(check.command, { stdio: 'inherit' })
} catch {
  process.exit(1)
}
markCheckPassed(process.cwd(), check.name, sourceHash)
