// tools/i18nUsage/matchRefs.ts
// 抜き出した参照を辞書のキーと突き合わせて集計する
import { allPaths, leafKeys, leafOrigins, leafValues, pathKinds } from './dictionary'
import { passThroughWrappers } from './passThroughWrappers'
import type { DictionaryOrigin, Ref } from './types'

export function matchRefs({
  refs,
  unresolvedDynamic,
  manualReview,
}: Record<'refs' | 'unresolvedDynamic' | 'manualReview', Ref[]>) {
  const missingRefs: Ref[] = []
  const existsAsPath = (pattern: string): boolean =>
    allPaths.has(pattern) || [...allPaths].some((path) => path.startsWith(pattern + '.'))
  const descendantLeaves = (pattern: string): string[] =>
    leafKeys.filter((key) => key === pattern || key.startsWith(pattern + '.'))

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
      const resolved = typedValues
        ? typedValues.map((value) => ref.pattern.replace('__DYNAMIC_SEGMENT__', value))
        : found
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
  // passThroughWrappers は参照抽出前に定義し、中継点内部の動的キーを除外する。
  // 中継点内部の i18nBase(key) は呼び出し元の関数を実行時に受け取るため、
  // このファイル内だけで静的展開できない。呼び出し元側で接頭辞関数を検出する。
  for (let index = unresolvedDynamic.length - 1; index >= 0; index--) {
    const ref = unresolvedDynamic[index]
    if (
      // IconRadioGroup 内部の i18nBase(key) と、stepChoiceI18nBase 経由の参照は
      // 呼び出し元側で接頭辞を検出するため、ここでは未解決として数えない。
      (ref.source === 'src/editor/parts/IconRadioGroup.vue' ||
        ref.source === 'src/editor/apps/scenarioEffects/ScenarioEffectsOverviewEditor.vue') &&
      ref.kind === 'dynamic call: unresolved function interpolation'
    ) {
      unresolvedDynamic.splice(index, 1)
    }
  }
  const unresolvedManualReview = manualReview.filter((ref) => !passThroughWrappers.has(ref.source))
  const productMissingRefs = missingRefs.filter((ref) => ref.source.replaceAll('\\', '/').startsWith('products/src/'))
  const mainMissingRefs = missingRefs.filter((ref) => !ref.source.replaceAll('\\', '/').startsWith('products/src/'))

  return {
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
  }
}

export type MatchResult = ReturnType<typeof matchRefs>
