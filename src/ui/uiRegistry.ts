// src/ui/uiRegistry.ts
import type { Component } from 'vue'
import { UiKind, UiLayoutType } from '@/types/OmikujiData'

/**
 * レイアウト用UI
 */
export type UiLoader = () => Promise<{ default: Component }>
type LayoutKey = NonNullable<UiLayoutType>

type LayoutRegistration = {
  loader: UiLoader
  category: string
}

const layouts: Partial<Record<LayoutKey, LayoutRegistration>> = {}
const layoutCategoryOrder = ['main', 'common', '2026-Q4']

// レジストリ操作
export const registerLayout = (map: Partial<Record<LayoutKey, LayoutRegistration>>) => Object.assign(layouts, map)
export const getLayoutLoader = (key: LayoutKey) => (Object.hasOwn(layouts, key) ? layouts[key]?.loader : undefined)
/** 登録済みのレイアウトのキー (Product 側で追加されたものも含む。登録順) */
export const getRegisteredLayoutKeys = (): LayoutKey[] => Object.keys(layouts)

/** カテゴリ順にまとめた登録済みレイアウト。カテゴリ内は登録順を維持する */
export const getRegisteredLayoutGroups = (): { category: string; keys: LayoutKey[] }[] => {
  const groups = new Map<string, LayoutKey[]>()
  for (const key of getRegisteredLayoutKeys()) {
    const category = layouts[key]?.category ?? 'main'
    const keys = groups.get(category) ?? []
    keys.push(key)
    groups.set(category, keys)
  }

  return [...groups.entries()]
    .sort(([a], [b]) => {
      const aIndex = layoutCategoryOrder.indexOf(a)
      const bIndex = layoutCategoryOrder.indexOf(b)
      if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex
      if (aIndex !== -1) return -1
      if (bIndex !== -1) return 1
      return a.localeCompare(b)
    })
    .map(([category, keys]) => ({ category, keys }))
}

// UIコンポーネントのレジストリ
const loaders: Partial<Record<UiKind, UiLoader>> = {}
export const registerUi = (map: Partial<Record<UiKind, UiLoader>>) => Object.assign(loaders, map)
export const getUiLoader = (kind: UiKind) => (Object.hasOwn(loaders, kind) ? loaders[kind] : undefined)
/** 登録済みの UI 種別のキー (Product 側で追加されたものも含む。登録順) */
export const getRegisteredUiKinds = (): UiKind[] => Object.keys(loaders)

// 表示せず、わんコメへの投稿・読み上げだけに使う UI(manifest.postOnlyUis の宣言)
// - 表示部品(loader)は登録しない。message step の宛先としてだけ既知にする
const postOnlyUis = new Set<UiKind>()
export const registerPostOnlyUis = (kinds: readonly UiKind[]) => kinds.forEach((kind) => postOnlyUis.add(kind))
export const isPostOnlyUi = (kind: UiKind) => postOnlyUis.has(kind)
/** 投稿専用として宣言された UI 種別のキー (登録順) */
export const getPostOnlyUiKinds = (): UiKind[] => [...postOnlyUis]
