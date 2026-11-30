// src/register/defineUi.ts
import type { Component } from 'vue'
import type { UiKind } from '@/types/OmikujiData'
import type { UiMessageSpec } from '@/types/generator/scripts/BotMessageSlotMap'
import type { LucideIconName } from '@/common/LucideIcon/useLucideIcon'
import { registerUi, type UiLoader } from '@/ui/uiRegistry'
import { registerUiEditor, type UiEditorDef } from '@/editor/ui/uiEditorRegistry'
import { registerUiKindIcons } from '@/maps/OmikujiData/ui/UiKindMap'
import { registerUiMessageSpecs } from '@/types/generator/scripts/BotMessageSlotMap'

type UiEditorLoader = () => Promise<{ default: Component }>
/** エディター(preview / slotsEditor を持つ場合は UiEditorDef) */
export type UiEditorEntry = UiEditorLoader | UiEditorDef

/**
 * UI の「配信画面(OBS)側」の登録情報。エディターを含まない。
 */
export type UiRuntimeDefinition = {
  /** UI 種別キー(uiKey) */
  kind: UiKind
  /** エディターで使うアイコン。本体の既知 UI は UiKindMap が持っているので省略する */
  icon?: LucideIconName
  /** 配信画面(OBS)側のコンポーネント */
  loader: UiLoader
  /** メッセージのスロット仕様(src/types/generator の UiMessageSpecs に未登録の UI だけ指定する) */
  messageSpec?: UiMessageSpec
  /** UI 内コンポーネント(標準セットなど)の登録 */
  registerComponents?: () => void
}

/**
 * UI 1 種類ぶんの登録情報(1 UI = 1 定義)。
 * 各 UI のフォルダに definition.ts として置き、registerUi.ts の一覧に足す。
 */
export type UiDefinition = UiRuntimeDefinition & {
  editor: UiEditorEntry
}

/** 型推論のためのヘルパー(実体は恒等関数) */
export const defineUi = (def: UiDefinition): UiDefinition => def

/**
 * 配信画面側とエディターを、別の export に分けて定義するためのヘルパー。
 * 配布パッケージの配信画面(main.ts)にエディターのコードを含めたくない UI に使う
 * (配布ビルドはコード分割をしないので、定義にエディターの loader があると、登録しなくても同梱される)
 *
 *   export const fooRuntime = defineUiRuntime({ ... })
 *   export const fooUi = /* @__PURE__ *\/ withUiEditor(fooRuntime, () => import('./editor/FooEditor.vue'))
 *
 * main.ts は fooRuntime だけを import する。fooUi に `@__PURE__` を付けるので、使われなければ同梱されない
 */
export const defineUiRuntime = (def: UiRuntimeDefinition): UiRuntimeDefinition => def
export const withUiEditor = (runtime: UiRuntimeDefinition, editor: UiEditorEntry): UiDefinition => ({
  ...runtime,
  editor,
})

const assertNoDuplicate = (defs: readonly { kind: string }[]) => {
  const seen = new Set<string>()
  for (const { kind } of defs) {
    if (seen.has(kind)) throw new Error(`UI 定義が重複しています: ${kind}`)
    seen.add(kind)
  }
}

const iconsOf = (defs: readonly UiRuntimeDefinition[]) =>
  Object.fromEntries(defs.filter((d) => d.icon).map((d) => [d.kind, d.icon!]))

/** 配信画面側の登録(アイコン・loader・メッセージ仕様・UI 内コンポーネント)。エディターは含まない */
export const registerUiRuntimes = (defs: readonly UiRuntimeDefinition[]) => {
  assertNoDuplicate(defs)
  registerUiKindIcons(iconsOf(defs))
  registerUi(Object.fromEntries(defs.map((d) => [d.kind, d.loader])))
  registerUiMessageSpecs(Object.fromEntries(defs.filter((d) => d.messageSpec).map((d) => [d.kind, d.messageSpec!])))
  for (const d of defs) d.registerComponents?.()
}

/**
 * エディターの登録。
 * registerUiEditor はアイコンを登録時に読むため、アイコン登録を必ず先に行う
 * (この呼び出し順依存をここに閉じ込める)。
 */
export const registerUiEditors = (defs: readonly UiDefinition[]) => {
  assertNoDuplicate(defs)
  registerUiKindIcons(iconsOf(defs))
  registerUiEditor(Object.fromEntries(defs.map((d) => [d.kind, d.editor])))
}

/** 配信画面側とエディターを、まとめて登録する */
export const registerUiDefinitions = (defs: readonly UiDefinition[]) => {
  registerUiRuntimes(defs)
  registerUiEditors(defs)
}
