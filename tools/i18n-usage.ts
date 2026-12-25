// tools/i18n-usage.ts
import { execFileSync } from 'node:child_process'
import { existsSync, globSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { editorMessages } from '../src/i18n/editor'

type Ref = { source: string; pattern: string; dynamic: boolean; kind: string }
type DictionaryOrigin = 'main' | 'Product'
const productI18nPath = resolve('products/src/i18n/index.ts')
// Product は任意 (サブモジュール未取得の clone でも本体だけで動く)。未取得なら Product 辞書は空として扱う。
// tsc が解決を試みないようファイル URL で読み込む。
const productAvailable = existsSync(productI18nPath)
const { privateMessages }: { privateMessages: { ja?: unknown }[] } = productAvailable
  ? await import(pathToFileURL(productI18nPath).href)
  : { privateMessages: [] }
if (!productAvailable) console.warn('[i18n:usage] Product submodule が未取得のため、本体の辞書とコードだけを検査します')
const leafKeys: string[] = []
const allPaths = new Set<string>()
const leafOrigins = new Map<string, Set<DictionaryOrigin>>()
// 衝突の分類用: 由来ごとの葉の値と、各パスの型
const leafValues = new Map<string, Map<DictionaryOrigin, string>>()
const pathKinds = new Map<string, Map<DictionaryOrigin, string>>()
const kindOf = (value: unknown): string =>
  typeof value === 'string'
    ? 'string'
    : Array.isArray(value)
      ? 'array'
      : value && typeof value === 'object'
        ? 'object'
        : typeof value
const flatten = (value: unknown, origin: DictionaryOrigin, prefix = ''): void => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? prefix + '.' + key : key
    allPaths.add(path)
    let kinds = pathKinds.get(path)
    if (!kinds) {
      kinds = new Map()
      pathKinds.set(path, kinds)
    }
    kinds.set(origin, kindOf(child))
    if (typeof child === 'string') {
      let origins = leafOrigins.get(path)
      if (!origins) {
        origins = new Set()
        leafOrigins.set(path, origins)
        leafKeys.push(path)
      }
      origins.add(origin)
      let values = leafValues.get(path)
      if (!values) {
        values = new Map()
        leafValues.set(path, values)
      }
      values.set(origin, child)
    } else flatten(child, origin, path)
  }
}
flatten(editorMessages.ja, 'main')
for (const messages of privateMessages) {
  if (messages.ja) flatten(messages.ja, 'Product')
}

const refs: Ref[] = []
const passThroughWrappers = new Set([
  'src/editor/parts/SettingItem.vue',
  'src/editor/parts/SectionCard.vue',
  'src/editor/parts/SubSectionHeader.vue',
  'src/editor/helpers/useTestPost.ts',
  'src/editor/ui/conditions/LayoutEditor.vue',
  'src/editor/shell/IssuesBadge.vue',
  'src/manager/components/ManagerFileItem.vue',
  'src/common/buildValidation/DataMismatchNotice.vue',
  // i18nBase(key) は受け取った i18nBaseOf(key) をそのまま返す中継点。
  'src/editor/parts/IconRadioGroup.vue',
  // action から翻訳キーを組み立てる中継点。呼び出し側の action 属性を検出する。
  'src/editor/parts/IconButton.vue',
])
const unresolvedDynamic: Ref[] = []
const missingRefs: Ref[] = []
const manualReview: Ref[] = []
const sourceFiles = [
  ...globSync('src/**/*.ts'),
  ...globSync('src/**/*.vue'),
  ...globSync('products/src/**/*.ts'),
  ...globSync('products/src/**/*.vue'),
].filter((file) => {
  const normalized = file.split(String.fromCharCode(92)).join('/')
  // Console は独立辞書・独立 i18n インスタンスを使うため Editor 辞書の検証対象外。
  return (
    !normalized.includes('/i18n/editor/ja/') &&
    !normalized.includes('/i18n/console/') &&
    !normalized.startsWith('src/console/') &&
    !normalized.startsWith('products/src/console/')
  )
})
const add = (source: string, pattern: string, kind: string) =>
  refs.push({
    source,
    pattern,
    dynamic: pattern.includes('__DYNAMIC_SEGMENT__') || pattern.includes('__DYNAMIC_MULTI_SEGMENT__'),
    kind,
  })
const toPattern = (
  template: string,
  constants: Map<string, string>,
  functionTemplates: Map<string, string>,
  unresolved: string[] = [],
  depth = 0
): string => {
  if (depth > 5) {
    unresolved.push('template expansion depth exceeded')
    return '__UNRESOLVED_DYNAMIC__'
  }
  return template.replace(/\$\{([^}]+)\}/g, (_match, expression: string) => {
    const value = expression.trim()
    const functionCall = value.match(/^([A-Za-z_$][\w$]*)\s*\(/)
    if (functionCall) {
      const functionTemplate = functionTemplates.get(functionCall[1])
      if (functionTemplate === undefined) {
        unresolved.push(value)
        return '__UNRESOLVED_DYNAMIC__'
      }
      return toPattern(functionTemplate, constants, functionTemplates, unresolved, depth + 1)
    }
    const constant = constants.get(value)
    if (constant !== undefined) {
      return constant.includes('${')
        ? toPattern(constant, constants, functionTemplates, unresolved, depth + 1)
        : constant
    }
    return '__DYNAMIC_SEGMENT__'
  })
}
const existsAsPath = (pattern: string): boolean =>
  allPaths.has(pattern) || [...allPaths].some((path) => path.startsWith(pattern + '.'))
const descendantLeaves = (pattern: string): string[] =>
  leafKeys.filter((key) => key === pattern || key.startsWith(pattern + '.'))

for (const file of sourceFiles) {
  const source = readFileSync(file, 'utf8')
  const sourcePath = file.split(String.fromCharCode(92)).join('/')
  const constantStrings = new Map<string, string>([
    ...[...source.matchAll(/\b(?:const|let)\s+(\w+)\s*=\s*(['"])([^'"\n]+)\2/g)].map(
      (match) => [match[1], match[3]] as [string, string]
    ),
    ...[...source.matchAll(/\b(?:const|let)\s+(\w+)\s*=\s*`([^`]+)`/g)].map(
      (match) => [match[1], match[2]] as [string, string]
    ),
  ])

  // 関数呼び出しを含むテンプレート補間を、同一ファイル内の関数テンプレートへ展開する。
  const functionTemplates = new Map<string, string>([
    ...[...source.matchAll(/\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=\s*\([^)]*\)\s*=>\s*`([^`]+)`/g)].map(
      (match) => [match[1], match[2]] as [string, string]
    ),
    ...[...source.matchAll(/\bfunction\s+([A-Za-z_$][\w$]*)\s*\([^)]*\)\s*\{[\s\S]*?return\s+`([^`]+)`/g)].map(
      (match) => [match[1], match[2]] as [string, string]
    ),
  ])
  const addTemplatePattern = (template: string, kind: string) => {
    const unresolved: string[] = []
    const pattern = toPattern(template, constantStrings, functionTemplates, unresolved)
    for (const expression of new Set(unresolved)) {
      unresolvedDynamic.push({
        source: sourcePath,
        pattern: expression,
        dynamic: true,
        kind: kind + ': unresolved function interpolation',
      })
    }
    if (!pattern.includes('__UNRESOLVED_DYNAMIC__')) add(sourcePath, pattern, kind)
  }

  // import alias が別関数を指す場合、そのローカル名 t は vue-i18n API として扱わない。
  const hasNonI18nTAlias = [...source.matchAll(/import\s*\{([^}]+)\}\s*from\s*(['"])([^'"]+)\2/g)].some(
    (match) => match[3] !== 'vue-i18n' && match[1].split(',').some((specifier) => /\bas\s+t\b/.test(specifier))
  )
  const translationApis = hasNonI18nTAlias ? '(?:te|tm|rt|tc|translate|\\$t)' : '(?:t|te|tm|rt|tc|translate|\\$t)'

  // vue-i18n のキー参照 API。別関数の alias t は除外する。
  const staticCall = new RegExp('(?<![\\w$.])' + translationApis + String.raw`\s*\(\s*(['"])([^'"\n]+)\1`, 'g')
  for (const match of source.matchAll(staticCall)) {
    // コメント例 notify.success(t('...')) をキー参照として数えない。
    if (match[2] !== '...') add(sourcePath, match[2], 'static call')
  }
  // IconButton は呼び出し元の action 属性を静的参照として検出するため、内部の動的 t() は数えない。
  if (!passThroughWrappers.has(sourcePath)) {
    const dynamicCall = new RegExp('(?<![\\w$.])' + translationApis + '\\s*\\(\\s*\\x60([^\\x60]+)\\x60', 'g')
    for (const match of source.matchAll(dynamicCall)) addTemplatePattern(match[1], 'dynamic call')
  }

  // t(variable) のように引数の出所を静的に追えない参照は、未解決として隠さず手動確認へ出す。
  const variableCall = new RegExp('(?<![\\w$.])' + translationApis + '\\s*\\(\\s*([A-Za-z_$][\\w$]*)\\s*[,)]', 'g')
  for (const match of source.matchAll(variableCall)) {
    const value = constantStrings.get(match[1])
    if (value !== undefined) {
      if (value.includes('${')) addTemplatePattern(value, 'dynamic variable call')
      else add(sourcePath, value, 'dynamic variable call')
    } else
      manualReview.push({
        source: sourcePath,
        pattern: match[1],
        dynamic: true,
        kind: 'variable key argument',
      })
  }

  // IconButton の action 属性は、呼び出し側の静的キー参照として数える。
  for (const tag of source.matchAll(/<IconButton\b([^>]*)>/g)) {
    const attributes = tag[1]
    const staticAction = attributes.match(/(?:^|\s)action\s*=\s*(?:"([^"]+)"|'([^']+)')/)
    const boundAction = attributes.match(/(?:^|\s):action\s*=\s*(?:"'([^']+)'"|'"([^']+)"')/)
    const actionValue = staticAction?.[1] ?? staticAction?.[2] ?? boundAction?.[1] ?? boundAction?.[2]
    if (actionValue) add(sourcePath, 'common.actions.' + actionValue, 'IconButton action')
  }

  const keyProperty =
    /(?:labelKey|descriptionKey|titleKey|tipKey|label-key|description-key|title-key|tip-key|i18nPrefix|i18n-prefix|i18n-base-of|keyPrefix)\s*[:=]\s*(['"])([^'"\n]+)\1/g
  for (const match of source.matchAll(keyProperty)) {
    const value = match[2].trim()
    // Vue の :labelKey="sec.labelKey" のような式は値そのものが翻訳キーではない。
    if (/^[A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*)*$/.test(value)) continue
    // 属性式内の template literal は動的セグメントとして解決する。
    if (value.startsWith('`') && value.endsWith('`')) {
      addTemplatePattern(value.slice(1, -1), 'key property')
    } else {
      add(sourcePath, value, 'key property')
    }
  }
  // オブジェクトリテラルの labelKey: `...${...}` 形式（FlightSeat の preset 等）
  const keyPropertyTemplate = /(?:labelKey|descriptionKey|titleKey|tipKey)\s*:\s*\x60([^\x60]+)\x60/g
  for (const match of source.matchAll(keyPropertyTemplate)) {
    addTemplatePattern(match[1], 'key property')
  }

  const prefixFunction = /(?:function\s+|const\s+)([\w$]*(?:I18nBase|KeyPrefix|Prefix)[\w$]*)[\s\S]{0,1800}?\n?}/gi
  for (const match of source.matchAll(prefixFunction)) {
    const literals = /return\s+(?:'([^']+)'|"([^"]+)"|\x60([^\x60]+)\x60)/g
    for (const ret of match[0].matchAll(literals)) {
      const value = ret[1] ?? ret[2] ?? ret[3]
      addTemplatePattern(value, 'prefix function: ' + match[1])
    }
  }

  // 補助検出: src 全体にある辞書キーと完全一致する文字列リテラルも参照候補として拾う。
  const exactLiteral = /(['"])([A-Za-z_$][\w$]*(?:\.[A-Za-z_$][\w$]*){1,})\1/g
  for (const match of source.matchAll(exactLiteral)) {
    if (allPaths.has(match[2])) add(sourcePath, match[2], 'exact key literal')
  }
}

// 型・スキーマで値の集合が限定されている動的キー。
// 値の根拠は各ファイルの union 型 / Zod enum / 固定配列。
const typedDynamicKeys: Record<string, Record<string, string[]>> = {
  'src/common/buildValidation/validateAgainstBuild.ts': {
    'uiSettings.common.buildMismatch.types.__DYNAMIC_SEGMENT__': ['ui', 'layout', 'gameScript'],
  },
}
const matches = (pattern: string): string[] => {
  const escaped = pattern.split(/(__DYNAMIC_MULTI_SEGMENT__|__DYNAMIC_SEGMENT__)/).map((part) => {
    if (part === '__DYNAMIC_MULTI_SEGMENT__') return '.+'
    if (part === '__DYNAMIC_SEGMENT__') return '[^.]+'
    return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  })
  const expression = new RegExp('^' + escaped.join('') + '$')
  return leafKeys.filter((key) => expression.test(key))
}
const matchedStatic = new Set<string>()
const matchedDynamic = new Set<string>()
const matchedByOrigin: Record<DictionaryOrigin, Set<string>> = {
  main: new Set(),
  Product: new Set(),
}
const markMatched = (key: string, dynamic: boolean, origin: DictionaryOrigin): void => {
  if (dynamic) matchedDynamic.add(key)
  else matchedStatic.add(key)
  matchedByOrigin[origin].add(key)
}
const missingSeen = new Set<string>()
const unresolvedSeen = new Set<string>()
const addMissing = (ref: Ref) => {
  const id = ref.source + '|' + ref.pattern + '|' + ref.kind
  if (missingSeen.has(id)) return
  missingSeen.add(id)
  missingRefs.push(ref)
}
for (const ref of refs) {
  const sourcePath = ref.source.replaceAll('\\', '/')
  const sourceOrigin: DictionaryOrigin = sourcePath.startsWith('products/src/') ? 'Product' : 'main'
  if (ref.kind.startsWith('prefix function')) {
    for (const suffix of ['label', 'description']) {
      const pattern = ref.pattern + '.' + suffix
      if (ref.dynamic) {
        const found = matches(pattern)
        if (!found.length) {
          const id = ref.source + '|' + pattern
          if (!unresolvedSeen.has(id)) {
            unresolvedSeen.add(id)
            unresolvedDynamic.push({ ...ref, pattern })
          }
        } else for (const key of found) markMatched(key, true, sourceOrigin)
      } else if (existsAsPath(pattern)) {
        for (const key of descendantLeaves(pattern)) markMatched(key, true, sourceOrigin)
      } else addMissing({ ...ref, pattern })
    }
  } else if (ref.dynamic) {
    const found = matches(ref.pattern)
    const typedValues = typedDynamicKeys[sourcePath]?.[ref.pattern]
    const resolved = typedValues ? typedValues.map((value) => ref.pattern.replace('__DYNAMIC_SEGMENT__', value)) : found
    if (!resolved.length || resolved.some((key) => !existsAsPath(key))) {
      const id = ref.source + '|' + ref.pattern
      if (!unresolvedSeen.has(id)) {
        unresolvedSeen.add(id)
        unresolvedDynamic.push(ref)
      }
    } else {
      for (const pattern of resolved) {
        for (const key of descendantLeaves(pattern)) markMatched(key, true, sourceOrigin)
      }
    }
  } else if (existsAsPath(ref.pattern)) {
    for (const key of descendantLeaves(ref.pattern)) markMatched(key, false, sourceOrigin)
  } else addMissing(ref)
}

const allReferenced = new Set([...matchedStatic, ...matchedDynamic])
const unused = leafKeys.filter((key) => !allReferenced.has(key))
const dynamicOnly = [...matchedDynamic].filter((key) => !matchedStatic.has(key))
const mainLeafKeyCountCurrent = leafKeys.filter((key) => leafOrigins.get(key)?.has('main')).length
const productLeafKeys = leafKeys.filter((key) => leafOrigins.get(key)?.has('Product'))
const productUnused = productLeafKeys.filter((key) => !matchedByOrigin.Product.has(key))
const collisions = leafKeys.filter((key) => leafOrigins.get(key)?.size === 2)
// 衝突の3分類: 同値 / 値違い / 型違い（片方だけ葉で、もう片方がオブジェクト等）
const sameValueCollisions = collisions.filter(
  (key) => leafValues.get(key)?.get('main') === leafValues.get(key)?.get('Product')
)
const diffValueCollisions = collisions.filter(
  (key) => leafValues.get(key)?.get('main') !== leafValues.get(key)?.get('Product')
)
const typeCollisions = [...pathKinds.entries()]
  .filter(([, kinds]) => kinds.size === 2 && kinds.get('main') !== kinds.get('Product'))
  .map(([key]) => key)
// 参照状況の4分類（件数のみ）
const referencedByMainOnly = leafKeys.filter(
  (key) => matchedByOrigin.main.has(key) && !matchedByOrigin.Product.has(key)
)
const referencedByProductOnly = leafKeys.filter(
  (key) => !matchedByOrigin.main.has(key) && matchedByOrigin.Product.has(key)
)
const referencedByBoth = leafKeys.filter((key) => matchedByOrigin.main.has(key) && matchedByOrigin.Product.has(key))
const formatKey = (key: string): string => {
  const origins = leafOrigins.get(key)
  const labels = [origins?.has('main') ? '本体' : '', origins?.has('Product') ? 'Product' : ''].filter(Boolean)
  return key + ' [' + labels.join(' + ') + ']'
}

// main の辞書を一時 worktree で実際に import し、同じ flatten 処理で葉キー数を測る。
// 一時フォルダは node_modules/.cache 配下に作る。リポジトリ直下に作ると
// 削除失敗時に残骸が目立つし、OS の temp だと node_modules の解決が効かない。
const getMainLeafKeyCount = (): number | null => {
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
const mainLeafKeyCount = getMainLeafKeyCount()
const mainDiff = mainLeafKeyCount === null ? null : mainLeafKeyCountCurrent - mainLeafKeyCount

const reportPath = resolve('development/work/editor-i18n-cleanup-report.md')
mkdirSync(dirname(reportPath), { recursive: true })
// passThroughWrappers は参照抽出前に定義し、中継点内部の動的キーを除外する。
// 中継点内部の i18nBase(key) は呼び出し元の関数を実行時に受け取るため、
// このファイル内だけで静的展開できない。呼び出し元側で接頭辞関数を検出する。
for (let index = unresolvedDynamic.length - 1; index >= 0; index--) {
  const ref = unresolvedDynamic[index]
  if (
    // IconRadioGroup 内部の i18nBase(key) と、stepChoiceI18nBase 経由の参照は
    // 呼び出し元側で接頭辞を検出するため、ここでは未解決として数えない。
    ((ref.source === 'src/editor/parts/IconRadioGroup.vue' ||
      ref.source === 'src/editor/apps/scenarioEffects/ScenarioEffectsOverviewEditor.vue') &&
      ref.kind === 'dynamic call: unresolved function interpolation')
  ) {
    unresolvedDynamic.splice(index, 1)
  }
}
const unresolvedManualReview = manualReview.filter((ref) => !passThroughWrappers.has(ref.source))
const productMissingRefs = missingRefs.filter((ref) => ref.source.replaceAll('\\', '/').startsWith('products/src/'))
const mainMissingRefs = missingRefs.filter((ref) => !ref.source.replaceAll('\\', '/').startsWith('products/src/'))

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
writeFileSync(reportPath, '# Editor i18n 使用状況レポート\n\n' + section, 'utf8')
console.log(
  '[i18n:usage] ' +
    leafKeys.length +
    ' unique keys (' +
    mainLeafKeyCountCurrent +
    ' main, ' +
    productLeafKeys.length +
    ' Product); unused ' +
    unused.length +
    '; Product unused ' +
    productUnused.length +
    '; collisions ' +
    collisions.length +
    '; dynamic-only ' +
    dynamicOnly.length +
    '; unresolved dynamic ' +
    unresolvedDynamic.length +
    '; missing refs ' +
    missingRefs.length +
    '; manual review ' +
    unresolvedManualReview.length +
    '; main ' +
    (mainLeafKeyCount ?? 'unavailable') +
    '; delta ' +
    (mainDiff === null ? 'unavailable' : (mainDiff >= 0 ? '+' : '') + mainDiff)
)
if (unresolvedDynamic.length || missingRefs.length) process.exitCode = 1
