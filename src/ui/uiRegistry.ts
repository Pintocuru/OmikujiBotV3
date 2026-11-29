// src/ui/uiRegistry.ts
import type { Component } from 'vue'
import { UiKind, UiLayoutType } from '@/types/OmikujiData'

/**
 * レイアウト用UI
 */
export type UiLoader = () => Promise<{ default: Component }>
type LayoutKey = NonNullable<UiLayoutType>
const layouts: Partial<Record<LayoutKey, UiLoader>> = {}

// レジストリ操作
export const registerLayout = (map: Partial<Record<LayoutKey, UiLoader>>) => Object.assign(layouts, map)
export const getLayoutLoader = (key: LayoutKey) => layouts[key]
/** 登録済みのレイアウトのキー (Product 側で追加されたものも含む。登録順) */
export const getRegisteredLayoutKeys = (): LayoutKey[] => Object.keys(layouts)

// UIコンポーネントのレジストリ
const loaders: Partial<Record<UiKind, UiLoader>> = {}
export const registerUi = (map: Partial<Record<UiKind, UiLoader>>) => Object.assign(loaders, map)
export const getUiLoader = (kind: UiKind) => loaders[kind]
/** 登録済みの UI 種別のキー (Product 側で追加されたものも含む。登録順) */
export const getRegisteredUiKinds = (): UiKind[] => Object.keys(loaders)
