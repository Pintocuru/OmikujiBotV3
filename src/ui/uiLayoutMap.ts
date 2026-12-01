// src/ui/uiLayoutMap.ts
import { UiKind, UiLayoutType } from '@/types/OmikujiData'

/**
 * レイアウトプリセットのUI表示マップ
 * label は editor/i18n/maps/UiMapMessages.ts にあります
 */
export const uiLayoutMap: Partial<Record<NonNullable<UiLayoutType>, UiKind[]>> = {
  // フキダシ
  commentBubble: ['commentBubble', 'characterStage'],
  // ゲームランキング
  gameRanking: ['gameRanking'],
  // おみくじ
  kujibikiPanel: ['kujibikiPanel', 'characterStage'],
}

export const registerUiLayoutMap = (layouts: Partial<Record<NonNullable<UiLayoutType>, UiKind[]>>) =>
  Object.assign(uiLayoutMap, layouts)

/**
 * マニフェスト(defineLayout の uis)から導出した、レイアウト → UI の対応表。
 * 旧 uiLayoutMap と並存している間は、導出した表を先に見る(旧 API の削除時に uiLayoutMap は無くなる)
 */
const derivedLayoutUis: Record<string, readonly UiKind[]> = {}

export const registerLayoutUis = (key: string, kinds: readonly UiKind[]) => {
  derivedLayoutUis[key] = [...kinds]
}

/** レイアウトが使う UI の種別。未登録のレイアウトは undefined(プロトタイプ上のキーは拾わない) */
export const getLayoutUis = (key: string): readonly UiKind[] | undefined => {
  if (Object.hasOwn(derivedLayoutUis, key)) return derivedLayoutUis[key]
  if (Object.hasOwn(uiLayoutMap, key)) return uiLayoutMap[key]
  return undefined
}
