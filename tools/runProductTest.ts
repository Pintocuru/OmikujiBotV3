// tools/runProductTest.ts
import { execSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'

// Product のテストを実行する。Product サブモジュール (products/) は任意で、
// 未取得の clone ではテスト対象がないため、失敗にせず明示してスキップする。
if (!existsSync(resolve('products/src'))) {
  console.log('⏭️ test:product: Product サブモジュールが未取得のためスキップ')
  process.exit(0)
}
try {
  execSync('vitest run', { stdio: 'inherit', env: { ...process.env, OMIKUJI_TEST_TARGET: 'product' } })
} catch {
  process.exit(1)
}
