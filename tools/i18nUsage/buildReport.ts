// tools/i18nUsage/buildReport.ts
// 集計結果を Markdown のレポートにする
import { leafKeys, leafOrigins, leafValues, pathKinds, productAvailable } from './dictionary'
import type { MatchResult } from './matchRefs'
import { passThroughWrappers } from './passThroughWrappers'

export function buildReport(result: MatchResult, mainLeafKeyCount: number | null): string {
  const {
    allReferenced,
    unused,
    dynamicOnly,
    mainLeafKeyCountCurrent,
    productLeafKeys,
    productUnused,
    collisions,
    sameValueCollisions,
    diffValueCollisions,
    typeCollisions,
    referencedByMainOnly,
    referencedByProductOnly,
    referencedByBoth,
    missingRefs,
    productMissingRefs,
    mainMissingRefs,
    unresolvedDynamic,
    unresolvedManualReview,
  } = result
  const mainDiff = mainLeafKeyCount === null ? null : mainLeafKeyCountCurrent - mainLeafKeyCount
  const formatKey = (key: string): string => {
    const origins = leafOrigins.get(key)
    const labels = [origins?.has('main') ? '本体' : '', origins?.has('Product') ? 'Product' : ''].filter(Boolean)
    return key + ' [' + labels.join(' + ') + ']'
  }
  const section = [
    '## 検証強化レポート: ' + new Date().toISOString(),
    '',
    '- Product サブモジュール: ' + (productAvailable ? '取得済み' : '未取得 (本体のみを検査)'),
    '- 本体辞書の葉キー数: ' + mainLeafKeyCountCurrent,
    '- Product 辞書の葉キー数: ' + productLeafKeys.length,
    '- 合成後のユニーク葉キー数: ' + leafKeys.length,
    '- main 葉キー数(比較元): ' + (mainLeafKeyCount ?? '測定失敗'),
    '- main → 現ブランチ差: ' + (mainDiff === null ? '算出不可' : (mainDiff >= 0 ? '+' : '') + mainDiff),
    '- 参照あり(静的・動的): ' + allReferenced.size,
    '- 参照ゼロ候補: ' + unused.length,
    '- Product コードから直接参照されないキー(本体コード経由の参照を含む): ' + productUnused.length,
    '- 参照状況: 本体コードのみ ' +
      referencedByMainOnly.length +
      ' / Product コードのみ ' +
      referencedByProductOnly.length +
      ' / 両方 ' +
      referencedByBoth.length +
      ' / どこからも参照されない ' +
      unused.length,
    '- 本体/Product キー衝突: ' +
      collisions.length +
      '（同値 ' +
      sameValueCollisions.length +
      ' / 値違い ' +
      diffValueCollisions.length +
      ' / 型違い ' +
      typeCollisions.length +
      '）',
    '- 動的参照でのみ到達: ' + dynamicOnly.length,
    '- 解決できない動的参照: ' + unresolvedDynamic.length,
    '- 参照先なし: ' + missingRefs.length,
    '- 要手動確認(t(variable)): ' + unresolvedManualReview.length,
    '',
    '### 参照先なし（Product コード）',
    ...productMissingRefs.map((ref) => '- ' + ref.pattern + ' [辞書由来: なし] (' + ref.kind + '; ' + ref.source + ')'),
    '',
    '### 参照先なし（本体コード）',
    ...mainMissingRefs.map((ref) => '- ' + ref.pattern + ' [辞書由来: なし] (' + ref.kind + '; ' + ref.source + ')'),
    '',
    '### 本体と Product のキー衝突（同値: 重複のみ）',
    ...sameValueCollisions.map((key) => '- ' + formatKey(key)),
    '',
    '### 本体と Product のキー衝突（値違い）',
    '',
    '| キー | 本体の値 | Product の値 |',
    '|---|---|---|',
    ...diffValueCollisions.map(
      (key) =>
        '| ' +
        key +
        ' | ' +
        (leafValues.get(key)?.get('main') ?? '') +
        ' | ' +
        (leafValues.get(key)?.get('Product') ?? '') +
        ' |'
    ),
    '',
    '### 本体と Product のキー衝突（型違い）',
    ...typeCollisions.map(
      (key) =>
        '- ' +
        key +
        ' [本体: ' +
        pathKinds.get(key)?.get('main') +
        ' / Product: ' +
        pathKinds.get(key)?.get('Product') +
        ']'
    ),
    '',
    '### 要手動確認(t(variable))',
    ...unresolvedManualReview.map((ref) => '- ' + ref.pattern + ' (' + ref.source + ')'),
    '',
    '### 中継点として許可した部品',
    ...[...passThroughWrappers].map((file) => '- ' + file),
    '',
    '### 参照ゼロ候補',
    ...unused.map((key) => '- ' + formatKey(key)),
    '',
    '### Product コードから直接参照されないキー(本体コード経由の参照を含む)',
    ...productUnused.map((key) => '- ' + formatKey(key)),
    '',
    '### 動的参照でのみ到達できるキー',
    ...dynamicOnly.map((key) => '- ' + formatKey(key)),
    '',
    '### 解決できない動的参照',
    ...unresolvedDynamic.map((ref) => '- ' + ref.pattern + ' (' + ref.kind + '; ' + ref.source + ')'),
    '',
  ].join('\n')
  return '# Editor i18n 使用状況レポート\n\n' + section
}
