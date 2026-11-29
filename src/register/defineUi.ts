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

/**
 * UI 1 種類ぶんの登録情報(1 UI = 1 定義)。
 * 各 UI のフォルダに definition.ts として置き、registerUi.ts の一覧に足す。
 */
export type UiDefinition = {
  /** UI 種別キー(uiKey) */
  kind: UiKind
  /** エディターで使うアイコン */
  icon: LucideIconName
  /** 配信画面(OBS)側のコンポーネント */
  loader: UiLoader
  /** エディター(preview / slotsEditor を持つ場合は UiEditorDef) */
  editor: UiEditorLoader | UiEditorDef
  /** メッセージのスロット仕様(src/types/generator の UiMessageSpecs に未登録の UI だけ指定する) */
  messageSpec?: UiMessageSpec
  /** UI 内コンポーネント(標準セットなど)の登録 */
  registerComponents?: () => void
}

/** 型推論のためのヘルパー(実体は恒等関数) */
export const defineUi = (def: UiDefinition): UiDefinition => def

/**
 * 定義をまとめて登録する。
 * registerUiEditor はアイコンを登録時に読むため、アイコン登録を必ず先に行う
 * (この呼び出し順依存をここに閉じ込める)。
 */
export const registerUiDefinitions = (defs: readonly UiDefinition[]) => {
  const seen = new Set<string>()
  for (const { kind } of defs) {
    if (seen.has(kind)) throw new Error(`UI 定義が重複しています: ${kind}`)
    seen.add(kind)
  }

  registerUiKindIcons(Object.fromEntries(defs.map((d) => [d.kind, d.icon])))
  registerUi(Object.fromEntries(defs.map((d) => [d.kind, d.loader])))
  registerUiEditor(Object.fromEntries(defs.map((d) => [d.kind, d.editor])))
  registerUiMessageSpecs(Object.fromEntries(defs.filter((d) => d.messageSpec).map((d) => [d.kind, d.messageSpec!])))
  for (const d of defs) d.registerComponents?.()
}
