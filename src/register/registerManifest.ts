// src/register/registerManifest.ts
// マニフェストから、レイアウト・UI・対応表・ゲームスクリプト・コンソール画面・エディターを登録する
import type { Manifest } from '@/register/defineManifest'
import type { LayoutDefinition } from '@/register/defineLayout'
import { registerUiRuntimes, registerUiEditors, type UiDefinition, type UiRuntimeDefinition } from '@/register/defineUi'
import { registerGameScriptDefinitions } from '@/register/defineGameScript'
import { registerConsoleViewDefinitions } from '@/register/defineConsoleView'
import { registerLayout } from '@/ui/uiRegistry'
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

const registerRuntime = (manifest: Manifest) => {
  const layouts = collectLayouts(manifest)
  const uis = collectManifestUis(manifest)
  registerUiRuntimes(uis)
  registerLayout(Object.fromEntries(layouts.map((l) => [l.key, l.loader])))
  for (const layout of layouts) {
    registerLayoutUis(layout.key, layout.uis.map((ui) => ui.kind))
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

/** コンソール側の登録(コンソール画面と、必要なゲームスクリプト) */
export const registerForConsole = (manifest: Manifest) => {
  if (manifest.consoleViews?.length) registerConsoleViewDefinitions(manifest.consoleViews)
  if (manifest.games?.length) registerGameScriptDefinitions(manifest.games)
}
