// src/ui/uiLayoutMap.ts
import { UiKind, UiLayoutType } from '@/types/OmikujiData'

/**
 * 本体のレイアウト → UI の静的な対応表。ビルドツール(Node)専用。
 * tools は registry(Vue を含む定義)を import できず、導出した表を使えないため、ビルド時の
 * 余計な UI 設定の除去(pruneUnusedUiSettings)用にだけ残している。
 * 登録には使わない(登録は defineLayout の uis から導出)。coreManifest.test.ts が導出結果との一致を検査する。
 * label は editor/i18n/maps/UiMapMessages.ts にあります
 */
export const uiLayoutMap: Partial<Record<NonNullable<UiLayoutType>, UiKind[]>> = {
  // フキダシ
  commentBubble: ['commentBubble', 'characterStage'],
  // ゲームランキング
  gameRanking: ['gameRanking'],
  // おみくじ
  kujibikiPanel: ['kujibikiPanel', 'characterStage'],
  // ライバーカウンター
  cookieCounter: ['cookieCounter'],
  // ユーザーコメント
  userComment: ['userComment'],
  // ユーザーボード
  userBoard: ['userBoard'],
}

/**
 * マニフェスト(defineLayout の uis)から導出した、レイアウト → UI の対応表。
 * 導出した表を先に見て、無ければ静的な uiLayoutMap(ビルドツール用)を見る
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
