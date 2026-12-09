import { existsSync, globSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { editorMessages } from '../src/i18n/editor'

type Ref = { source: string; pattern: string; dynamic: boolean; kind: string }
const leafKeys: string[] = []
const flatten = (value: unknown, prefix = ''): void => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return
  for (const [key, child] of Object.entries(value)) {
    const path = prefix ? prefix + '.' + key : key
    if (typeof child === 'string') leafKeys.push(path)
    else flatten(child, path)
  }
}
flatten(editorMessages.ja)

const refs: Ref[] = []
const unresolvedDynamic: Ref[] = []
const sourceFiles = [...globSync('src/**/*.ts'), ...globSync('src/**/*.vue')].filter(
  (file) => !file.includes('/i18n/editor/ja/')
)
const add = (source: string, pattern: string, kind: string) =>
  refs.push({ source, pattern, dynamic: pattern.includes('__DYNAMIC_SEGMENT__'), kind })
const toPattern = (template: string, constants: Map<string, string>) =>
  template.replace(/\$\{([^}]+)\}/g, (_match, expression: string) =>
    constants.get(expression.trim()) ?? '__DYNAMIC_SEGMENT__'
  )

for (const file of sourceFiles) {
  const source = readFileSync(file, 'utf8')
  const constantStrings = new Map(
    [...source.matchAll(/\bconst\s+(\w+)\s*=\s*(['\"])([^'\"\n]+)\2/g)].map((match) => [match[1], match[3]])
  )
  const staticCall = /(?:\b(?:t|translate)|\$t)\s*\(\s*(['"])([^'"\n]+)\1/g
  for (const match of source.matchAll(staticCall)) add(file, match[2], 'static call')
  const dynamicCall = /(?:\b(?:t|translate)|\$t)\s*\(\s*\x60([^\x60]+)\x60/g
  for (const match of source.matchAll(dynamicCall)) add(file, toPattern(match[1], constantStrings), 'dynamic call')
  const keyProperty = /(?:labelKey|descriptionKey|titleKey|label-key|description-key|title-key|i18nPrefix|i18n-prefix|i18n-base-of|keyPrefix)\s*[:=]\s*(['"])([^'"\n]+)\1/g
  for (const match of source.matchAll(keyProperty)) add(file, match[2], 'key property')
  const prefixFunction = /(?:function\s+|const\s+)([\w$]*(?:I18nBase|KeyPrefix|Prefix)[\w$]*)[\s\S]{0,1800}?\n?}/g
  for (const match of source.matchAll(prefixFunction)) {
    const literals = /return\s+(?:'([^']+)'|"([^"]+)"|\x60([^\x60]+)\x60)/g
    for (const ret of match[0].matchAll(literals)) {
      const value = ret[1] ?? ret[2] ?? ret[3]
      add(file, toPattern(value, constantStrings), 'prefix function: ' + match[1])
    }
  }
}

const matchedStatic = new Set<string>()
const matchedDynamic = new Set<string>()

// 型・スキーマで値の集合が限定されている動的キー。
// 値の根拠は各ファイルの union 型 / Zod enum / 固定配列。
const typedDynamicKeys: Record<string, Record<string, string[]>> = {
  'src/common/buildValidation/validateAgainstBuild.ts': {
    'uiSettings.common.buildMismatch.types.__DYNAMIC_SEGMENT__': ['ui', 'layout', 'gameScript'],
  },
  'src/editor/apps/appInfo/AvailableFeatures/AvailableFeaturesInfo.vue': {
    'appInfoEditor.features.__DYNAMIC_SEGMENT__.empty': ['ui', 'layout', 'gameScript'],
  },
  'src/console/shell/ServerStatus.vue': {
    'shell.server.__DYNAMIC_SEGMENT__': ['checking', 'online', 'offline'],
  },
  'src/console/control/UsersConsole/components/UserRow.vue': {
    'usersConsole.table.relative.__DYNAMIC_SEGMENT__': ['minutes', 'hours', 'days'],
  },
  'src/console/control/UsersConsole/components/UserSearchBar.vue': {
    'usersConsole.table.__DYNAMIC_SEGMENT__': ['user', 'team', 'score', 'gift', 'time', 'latestComment'],
  },
  'src/console/control/UsersConsole/components/UsersResetDialog.vue': {
    'usersConsole.reset.targets.__DYNAMIC_SEGMENT__': ['score', 'teamScore', 'team', 'tags', 'title', 'badges'],
  },
}
const matches = (pattern: string): string[] => {
  const escaped = pattern.split('__DYNAMIC_SEGMENT__').map((part) =>
    part.replace(/[.*+?^$|()[\]{}\\]/g, '\\$&')
  )
  const expression = new RegExp('^' + escaped.join('[^.]+') + '$')
  return leafKeys.filter((key) => expression.test(key))
}
for (const ref of refs) {
  const sourcePath = ref.source.replaceAll('\\', '/')
  if (ref.kind.startsWith('prefix function')) {
    for (const suffix of ['label', 'description']) {
      const pattern = ref.pattern + '.' + suffix
      if (ref.dynamic) {
        const found = matches(pattern)
        if (!found.length) unresolvedDynamic.push({ ...ref, pattern })
        else for (const key of found) matchedDynamic.add(key)
      } else if (leafKeys.includes(pattern)) matchedDynamic.add(pattern)
    }
  } else if (ref.dynamic) {
    const found = matches(ref.pattern)
    const typedValues = typedDynamicKeys[sourcePath]?.[ref.pattern]
    const resolved = found.length ? found : typedValues?.map((value) =>
      ref.pattern.replace('__DYNAMIC_SEGMENT__', value)
    ) ?? []
    if (!resolved.length || resolved.some((key) => !leafKeys.includes(key))) unresolvedDynamic.push(ref)
    else for (const key of resolved) matchedDynamic.add(key)
  } else if (leafKeys.includes(ref.pattern)) matchedStatic.add(ref.pattern)
}
const allReferenced = new Set([...matchedStatic, ...matchedDynamic])
const unused = leafKeys.filter((key) => !allReferenced.has(key))
const dynamicOnly = [...matchedDynamic].filter((key) => !matchedStatic.has(key))
const reportPath = resolve('development/work/editor-i18n-cleanup-report.md')
mkdirSync(dirname(reportPath), { recursive: true })
const previous = existsSync(reportPath)
  ? readFileSync(reportPath, 'utf8')
  : '# Editor i18n 使用状況レポート\n'
const section = [
  '## 実行結果: ' + new Date().toISOString(),
  '',
  '- 葉キー数: ' + leafKeys.length,
  '- 参照あり(静的含む): ' + allReferenced.size,
  '- 参照ゼロ候補: ' + unused.length,
  '- 動的参照でのみ到達: ' + dynamicOnly.length,
  '- 解決できない動的参照: ' + unresolvedDynamic.length,
  '',
  '### 参照ゼロ候補',
  ...unused.map((key) => '- ' + key),
  '',
  '### 動的参照でのみ到達できるキー',
  ...dynamicOnly.map((key) => '- ' + key),
  '',
  '### 解決できない動的参照(要手動確認)',
  ...unresolvedDynamic.map((ref) => '- ' + ref.pattern + ' (' + ref.kind + '; ' + ref.source + ')'),
  '',
].join('\n')
writeFileSync(reportPath, previous.trimEnd() + '\n\n' + section, 'utf8')
console.log('[i18n:usage] ' + leafKeys.length + ' keys; unused ' + unused.length +
  '; dynamic-only ' + dynamicOnly.length + '; unresolved dynamic ' + unresolvedDynamic.length)
if (unresolvedDynamic.length) process.exitCode = 1
