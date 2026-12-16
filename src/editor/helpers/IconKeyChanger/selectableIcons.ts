// src/editor/helpers/IconKeyChanger/selectableIcons.ts
import type { CharacterType } from '@/types/OmikujiData'

/**
 * キャラクターの「画像のある表情」(iconKey の付け替え先にできるもの)
 * 判定の基準はここ1か所(不正判定と選択肢の両方が使う)
 */
export const getSelectableIconKeys = (character: CharacterType | null): { key: string; label: string }[] =>
  Object.entries(character?.image ?? {})
    .filter(([, item]) => item?.src.some((path) => path && path.trim()))
    .map(([key, item]) => ({ key, label: item.label || key }))
