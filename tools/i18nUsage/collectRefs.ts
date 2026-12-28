// tools/i18nUsage/collectRefs.ts
// ソースコードから翻訳キーの参照を抜き出す
import { globSync, readFileSync } from 'node:fs'
import { allPaths } from './dictionary'
import { passThroughWrappers } from './passThroughWrappers'
import type { Ref } from './types'

export function collectRefs() {
  const refs: Ref[] = []
  const unresolvedDynamic: Ref[] = []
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

  return { refs, unresolvedDynamic, manualReview }
}
