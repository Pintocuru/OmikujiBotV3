// tools/i18n-usage.ts
// Editor 辞書の使われ方を検査する。参照先のないキー・解決できない動的参照があれば失敗する。
//   npx tsx tools/i18n-usage.ts            … 検査だけ (ファイルは書き換えない)
//   npx tsx tools/i18n-usage.ts --report   … development/work のレポートも更新する (Product が必要)
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { buildReport } from './i18nUsage/buildReport'
import { collectRefs } from './i18nUsage/collectRefs'
import { leafKeys, productAvailable } from './i18nUsage/dictionary'
import { getMainLeafKeyCount } from './i18nUsage/mainLeafKeyCount'
import { matchRefs } from './i18nUsage/matchRefs'

const writeReport = process.argv.includes('--report')
if (writeReport && !productAvailable) {
  console.error('[i18n:usage] Product が未取得のため --report は使えません (レポートから Product ぶんが消えるため)')
  process.exit(1)
}
if (!productAvailable) console.warn('[i18n:usage] Product submodule が未取得のため、本体の辞書とコードだけを検査します')

const result = matchRefs(collectRefs())

if (writeReport) {
  const reportPath = resolve('development/work/editor-i18n-cleanup-report.md')
  mkdirSync(dirname(reportPath), { recursive: true })
  writeFileSync(reportPath, buildReport(result, getMainLeafKeyCount()), 'utf8')
  console.log('[i18n:usage] レポートを更新しました: ' + reportPath)
}

console.log(
  `[i18n:usage] ${leafKeys.length} unique keys (${result.mainLeafKeyCountCurrent} main, ${result.productLeafKeys.length} Product); ` +
    `unused ${result.unused.length}; Product unused ${result.productUnused.length}; collisions ${result.collisions.length}; ` +
    `dynamic-only ${result.dynamicOnly.length}; unresolved dynamic ${result.unresolvedDynamic.length}; ` +
    `missing refs ${result.missingRefs.length}; manual review ${result.unresolvedManualReview.length}`
)
if (result.unresolvedDynamic.length || result.missingRefs.length) process.exitCode = 1
