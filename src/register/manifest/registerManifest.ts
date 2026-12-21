// src/register/manifest/registerManifest.ts
// マニフェストから、レイアウト・UI・対応表・ゲームスクリプト・コンソール画面・エディターを登録する
import type { Manifest } from '@/register/manifest/defineManifest'
import type { LayoutDefinition } from '@/register/define/defineLayout'
import {
  registerUiRuntimes,
  registerUiEditors,
  type UiDefinition,
  type UiRuntimeDefinition,
} from '@/register/define/defineUi'
import { registerGameScriptDefinitions } from '@/register/define/defineGameScript'
import { registerLayout, registerPostOnlyUis } from '@/ui/uiRegistry'
import { registerLayoutUis } from '@/ui/uiLayoutMap'

/** 同じ定義オブジェクトは 1 つにまとめ、同じキーで別の定義があれば例外にする */
const collectLayouts = (manifest: Manifest): LayoutDefinition[] => {
  const byKey = new Map<string, LayoutDefinition>()
  for (const layout of manifest.layouts) {
    const found = byKey.get(layout.key)
    if (found && found !== layout) throw new Error(`レイアウト ${layout.key}: 異なる定義で重複しています`)
    byKey.set(layout.key, layout)
  }
  return [...byKey.values()]
}

/** マニフェストのレイアウトが使う UI の配信画面側定義(同じ定義は 1 回だけ) */
export const collectManifestUis = (manifest: Manifest): UiRuntimeDefinition[] => {
  const byKind = new Map<string, UiRuntimeDefinition>()
  for (const layout of collectLayouts(manifest)) {
    for (const ui of layout.uis) {
      const found = byKind.get(ui.kind)
      if (found && found !== ui) throw new Error(`レイアウト ${layout.key}: UI ${ui.kind} が異なる定義で重複しています`)
      byKind.set(ui.kind, ui)
    }
  }
  return [...byKind.values()]
}

/** エディター定義の過不足。問題がなければ空配列 */
export const collectManifestEditorProblems = (manifest: Manifest, editors: readonly UiDefinition[]): string[] => {
  const editorKinds = new Set<string>(editors.map((e) => e.kind))
  const usedKinds = new Set<string>()
  const problems: string[] = []
  for (const layout of manifest.layouts) {
    for (const ui of layout.uis) {
      usedKinds.add(ui.kind)
      if (!editorKinds.has(ui.kind)) problems.push(`${layout.key}: ${ui.kind} のエディターが未登録`)
    }
  }
  for (const kind of editorKinds) {
    if (!usedKinds.has(kind)) problems.push(`${kind}: どのレイアウトも使っていないエディターが渡されている(過剰登録)`)
  }
  return problems
}

/**
 * manifest.componentSets の過不足(レイアウトの uis に無い UI を指定している)。問題がなければ空配列
 * - 登録の副作用が起きる前に、まとめて見つけるための検査(registerUiRuntimes の例外より前に出す)
 */
export const collectManifestComponentSetProblems = (manifest: Manifest): string[] => {
  const usedKinds = new Set<string>()
  for (const layout of manifest.layouts) for (const ui of layout.uis) usedKinds.add(ui.kind)

  const layoutKeys = manifest.layouts.map((layout) => layout.key).join(', ')
  const problems: string[] = []
  for (const kind of Object.keys(manifest.componentSets)) {
    if (usedKinds.has(kind)) continue
    problems.push(
      `componentSets: UI "${kind}" は、レイアウト(${layoutKeys})の uis に含まれていません。` +
        `レイアウト定義の uis に "${kind}" を追加する(レイアウトの Vue にも表示部品を置く)か、` +
        `componentSets から "${kind}" を外してください(使われている UI: ${[...usedKinds].join(', ')})`
    )
  }
  return problems
}

/**
 * manifest.postOnlyUis の矛盾(表示する UI を投稿専用にも宣言している)。
 * 問題がなければ空配列
 */
export const collectManifestPostOnlyProblems = (manifest: Manifest): string[] => {
  const usedKinds = new Set<string>()
  for (const layout of manifest.layouts) for (const ui of layout.uis) usedKinds.add(ui.kind)

  const problems: string[] = []
  for (const kind of manifest.postOnlyUis ?? []) {
    if (usedKinds.has(kind)) {
      problems.push(
        `postOnlyUis: UI "${kind}" はレイアウトの uis にも含まれています。` +
          `表示するなら postOnlyUis から外し、表示しないならレイアウトの uis と componentSets から外してください`
      )
    } else if (Object.hasOwn(manifest.componentSets, kind)) {
      problems.push(
        `postOnlyUis: UI "${kind}" は componentSets にも書かれています。` +
          `表示しない UI のセット選択は不要なので、componentSets から外してください`
      )
    }
  }
  return problems
}

const registerRuntime = (manifest: Manifest) => {
  const problems = [...collectManifestComponentSetProblems(manifest), ...collectManifestPostOnlyProblems(manifest)]
  if (problems.length > 0) {
    throw new Error(`manifest の登録に問題があります:\n${problems.map((p) => `- ${p}`).join('\n')}`)
  }
  if (manifest.postOnlyUis?.length) registerPostOnlyUis(manifest.postOnlyUis)
  const layouts = collectLayouts(manifest)
  const uis = collectManifestUis(manifest)
  // manifest.componentSets で、UI 内コンポーネントの登録セットを明示的に選ぶ
  registerUiRuntimes(uis, manifest.componentSets)
  registerLayout(
    Object.fromEntries(
      layouts.map((layout) => [layout.key, { loader: layout.loader, category: layout.category ?? 'main' }])
    )
  )
  for (const layout of layouts) {
    registerLayoutUis(
      layout.key,
      layout.uis.map((ui) => ui.kind)
    )
  }
  if (manifest.games?.length) registerGameScriptDefinitions(manifest.games)
}

/** 配信画面(OBS)側の登録。エディターは含まない */
export const registerForGenerator = (manifest: Manifest) => registerRuntime(manifest)

/** エディター側の登録。エディター定義の過不足があれば、何も登録せずに例外にする */
export const registerForEditor = (manifest: Manifest, editors: readonly UiDefinition[]) => {
  const problems = collectManifestEditorProblems(manifest, editors)
  if (problems.length > 0) {
    throw new Error(`エディターの登録に問題があります:\n${problems.map((p) => `- ${p}`).join('\n')}`)
  }
  registerRuntime(manifest)
  registerUiEditors(editors)
}
