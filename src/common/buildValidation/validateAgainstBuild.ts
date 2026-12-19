// src/common/buildValidation/validateAgainstBuild.ts
import { isGameScriptKey, OmikujiDataType } from '@/types/OmikujiData'
import { collectRequirements, type PresetRequirements } from './collectRequirements'
import { getLayoutLoader, getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getGameScriptLoader } from '@/games/gameScriptRegistry'
import { dialog } from '@/common/Dialog/dialogState'
import { notify } from '@/common/Notice/notify'
import { postSystemMessage } from '@/sdk/post/PostOneComme'

/**
 * ビルド未対応データの検証
 * - 現在のビルドで登録されていない UI / レイアウト / gameScript をデータが使っていないかを調べる
 */

type UnsupportedKeyType = 'ui' | 'layout' | 'gameScript'
export type UnsupportedKey = { type: UnsupportedKeyType; key: string }

const typeLabel: Record<UnsupportedKeyType, string> = {
  ui: 'UI',
  layout: 'レイアウト',
  gameScript: 'gameScript',
}

/** 「UI: xxx、レイアウト: yyy」形式の一覧文字列 */
const formatUnsupportedKeys = (items: UnsupportedKey[]): string =>
  items.map(({ type, key }) => `${typeLabel[type]}: ${key}`).join('、')

/** ユーザー向けの「データ不一致」文言 */
export type BuildMismatchTranslate = (key: string, values?: Record<string, string>) => string

export const formatBuildMismatchMessage = (items: UnsupportedKey[], translate?: BuildMismatchTranslate): string => {
  if (!translate) {
    return `このデータは、このビルドで未対応の機能(${formatUnsupportedKeys(items)})を含んでいます。対応するビルドで開いてください`
  }

  const key = 'uiSettings.common.buildMismatch'
  const details = items
    .map(({ type, key: itemKey }) => translate(`${key}.types.${type}`, { key: itemKey }))
    .join(translate(`${key}.separator`))
  return translate(`${key}.message`, { details })
}

/**
 * 使用機能のうち、このビルドで未登録のものを返す
 * @returns 未対応キーの一覧(空配列なら問題なし)
 */
export const findUnsupported = ({ ui, layouts, gameScripts }: PresetRequirements): UnsupportedKey[] => {
  const unsupported: UnsupportedKey[] = []

  // 'constructor' などの継承プロパティを「登録済み」と誤判定しないよう、登録済みキーの一覧と照合する
  const registeredUi = new Set<string>(getRegisteredUiKinds())
  for (const kind of ui) {
    if (!registeredUi.has(kind)) unsupported.push({ type: 'ui', key: kind })
  }
  for (const layout of layouts) {
    if (!getLayoutLoader(layout)) unsupported.push({ type: 'layout', key: layout })
  }
  // gameScript: scriptKey は文字列なので、gameScriptKeys にない値も未対応として扱う
  for (const scriptKey of gameScripts) {
    if (!isGameScriptKey(scriptKey) || !getGameScriptLoader(scriptKey)) {
      unsupported.push({ type: 'gameScript', key: scriptKey })
    }
  }

  return unsupported
}

/**
 * データが、このビルドで未登録のキーを使っていないか検証する
 * (使用機能の抽出は collectRequirements。Manager の一覧でも同じ抽出を使う)
 * @returns 未対応キーの一覧(空配列なら問題なし)
 */
export const validateAgainstBuild = (data: OmikujiDataType): UnsupportedKey[] =>
  findUnsupported(collectRequirements(data))

/**
 * 未登録レイアウトを既定レイアウトへ寄せる
 * - レイアウトは表示の器なので、イベントやアセットを捨てずに開いて選び直せるようにする
 * - UI / gameScript の未対応は従来どおり validateAgainstBuild で弾く
 * @returns 置き換えた場合だけ、元のキーと置き換え先
 */
export const repairUnsupportedLayout = (data: OmikujiDataType): { from: string; to: string } | undefined => {
  const layout = data.ui.layout
  if (!layout || getLayoutLoader(layout)) return undefined

  const fallback = getLayoutLoader('commentBubble') ? 'commentBubble' : getRegisteredLayoutKeys()[0]
  if (!fallback) return undefined

  data.ui.layout = fallback
  return { from: layout, to: fallback }
}

/**
 * 「データ不一致」エラー
 * - 実行時の保険(ローダーの動的 import 失敗など)で投げ、画面側が同じ表示に流せるようにする
 */
export class BuildMismatchError extends Error {
  readonly unsupported: UnsupportedKey[]

  constructor(unsupported: UnsupportedKey[], options?: { cause?: unknown }) {
    super(formatBuildMismatchMessage(unsupported), options)
    this.name = 'BuildMismatchError'
    this.unsupported = unsupported
  }
}

type ReportOptions = {
  /** modal: 読み込み拒否など / toast: 実行中(OBS 表示など)で画面を塞がない */
  display?: 'modal' | 'toast'
  /** わんコメへの連続投稿を抑える(3秒に1回) */
  throttle?: boolean
  translate?: BuildMismatchTranslate
}

/**
 * 「データ不一致」を画面に表示し、わんコメにもシステムメッセージとして投稿する
 * (わんコメへの投稿はコンソールエラーの代わりを兼ねる)
 */
export const reportDataMismatch = (
  items: UnsupportedKey[],
  { display = 'modal', throttle = false, translate }: ReportOptions = {}
) => {
  const text = formatBuildMismatchMessage(items, translate)
  const title = translate?.('uiSettings.common.buildMismatch.title') ?? 'データが不一致です'

  // toast は実行中(OBS の配信画面など)の表示なので、配信画面向け(stage)に出す
  if (display === 'toast') notify.error(title, { text, scope: 'stage' })
  else void dialog.alert({ tone: 'error', title, text })

  // わんコメに接続できない環境では失敗するため、握りつぶす(画面表示は済んでいる)
  postSystemMessage(`❌ ${title}: ${text}`, { username: 'error', throttle }).catch(() => {
    // 接続できない環境では通知に失敗しても無視する
  })
}
