// src/common/buildValidation/validateAgainstBuild.ts
import { isGameScriptKey, OmikujiDataType } from '@/types/OmikujiData'
import {
  collectRequirementEntries,
  type PresetRequirements,
  type RequirementEntry,
  type RequirementOrigin,
  type UnsupportedKey,
} from './collectRequirements'
import { describeUnsupportedForDeveloper } from './describeMismatch'
import { getLayoutLoader, getRegisteredLayoutKeys, getRegisteredUiKinds, isPostOnlyUi } from '@/ui/uiRegistry'
import { getGameScriptLoader } from '@/games/gameScriptRegistry'
import { dialog } from '@/common/Dialog/dialogState'
import { notify } from '@/common/Notice/notify'
import { postSystemMessage } from '@/sdk/post/PostOneComme'

/**
 * ビルド未対応データの検証
 * - 現在のビルドで登録されていない UI / レイアウト / gameScript をデータが使っていないかを調べる
 */

export type { UnsupportedKey }

/** 出所を並べる最大数(これを超えた分は「他N件」にまとめる) */
const MAX_SHOWN_ORIGINS = 2

/** ユーザー向けの「データ不一致」文言 */
export type BuildMismatchTranslate = (key: string, values?: Record<string, string>) => string

const MISMATCH_KEY = 'uiSettings.common.buildMismatch'

/** translate が無いとき(ビルドの外・例外メッセージ)の日本語。i18n の ja と同じ文言にそろえる */
const fallbackTemplates: Record<string, string> = {
  [`${MISMATCH_KEY}.from.settings`]: 'UI設定',
  [`${MISMATCH_KEY}.from.layout`]: 'レイアウト設定',
  [`${MISMATCH_KEY}.from.messageStep`]: 'シナリオ「{scenario}」のメッセージ',
  [`${MISMATCH_KEY}.from.gameScriptStep`]: 'シナリオ「{scenario}」のゲームスクリプト',
  [`${MISMATCH_KEY}.from.more`]: '他{count}件',
  [`${MISMATCH_KEY}.from.wrap`]: '({details})',
  [`${MISMATCH_KEY}.separator`]: '、',
}

const fallbackTranslate: BuildMismatchTranslate = (key, values = {}) =>
  (fallbackTemplates[key] ?? key).replace(/\{(\w+)\}/g, (_, name: string) => values[name] ?? '')

/** 出所 1 つぶんの文言(シナリオ名が無ければ id を出す) */
const formatOrigin = (origin: RequirementOrigin, translate: BuildMismatchTranslate): string => {
  if (origin.from === 'settings' || origin.from === 'layout') return translate(`${MISMATCH_KEY}.from.${origin.from}`)
  const scenario = origin.scenarioName || origin.scenarioId || '?'
  return translate(`${MISMATCH_KEY}.from.${origin.from}`, { scenario })
}

/** 「(シナリオ「いい子」のメッセージ、他2件)」形式。出所が無ければ空文字 */
const formatOrigins = (origins: RequirementOrigin[] | undefined, translate: BuildMismatchTranslate): string => {
  if (!origins?.length) return ''
  const shown = origins.slice(0, MAX_SHOWN_ORIGINS).map((origin) => formatOrigin(origin, translate))
  const rest = origins.length - shown.length
  if (rest > 0) shown.push(translate(`${MISMATCH_KEY}.from.more`, { count: String(rest) }))
  return translate(`${MISMATCH_KEY}.from.wrap`, { details: shown.join(translate(`${MISMATCH_KEY}.separator`)) })
}

const fallbackTypeLabel: Record<UnsupportedKey['type'], string> = {
  ui: 'UI',
  layout: 'レイアウト',
  gameScript: 'ゲームスクリプト',
}

export const formatBuildMismatchMessage = (items: UnsupportedKey[], translate?: BuildMismatchTranslate): string => {
  const t = translate ?? fallbackTranslate
  const details = items
    .map(({ type, key: itemKey, origins }) => {
      const label = translate
        ? translate(`${MISMATCH_KEY}.types.${type}`, { key: itemKey })
        : `${fallbackTypeLabel[type]}: ${itemKey}`
      return `${label}${formatOrigins(origins, t)}`
    })
    .join(t(`${MISMATCH_KEY}.separator`))

  if (!translate) {
    return `このデータは、このビルドで未対応の機能(${details})を含んでいます。対応するビルドで開いてください`
  }
  return translate(`${MISMATCH_KEY}.message`, { details })
}

/** 右上バッジ用の短い表記(言語に依存しない)。例: `ui: commentBubble ← message「いい子」` */
export const formatUnsupportedBrief = ({ type, key, origins }: UnsupportedKey): string => {
  const first = origins?.[0]
  if (!first) return `${type}: ${key}`
  const scenario = 'scenarioName' in first ? first.scenarioName || first.scenarioId : undefined
  const from = first.from === 'messageStep' ? 'message' : first.from === 'gameScriptStep' ? 'gameScript' : first.from
  const rest = (origins?.length ?? 1) - 1
  return `${type}: ${key} ← ${from}${scenario ? `「${scenario}」` : ''}${rest > 0 ? ` +${rest}` : ''}`
}

/**
 * 使用機能のうち、このビルドで未登録のものを返す(出所つき)
 * @returns 未対応キーの一覧(空配列なら問題なし)
 */
export const findUnsupportedEntries = (entries: readonly RequirementEntry[]): UnsupportedKey[] => {
  const unsupported: UnsupportedKey[] = []
  // 'constructor' などの継承プロパティを「登録済み」と誤判定しないよう、登録済みキーの一覧と照合する
  const registeredUi = new Set<string>(getRegisteredUiKinds())

  for (const { type, key, origins } of entries) {
    // 投稿専用 UI(manifest.postOnlyUis)は、message step の宛先としてだけ既知にする。
    // ui.settings 由来の要求は、表示しない UI の設定が残っている不整合として従来どおり弾く。
    // 出所を持たない経路(Manager の一覧)では由来を区別できないため、宣言を優先して通す
    const postOnlySupported =
      type === 'ui' && isPostOnlyUi(key) && origins.every((origin) => origin.from === 'messageStep')
    // gameScript: scriptKey は文字列なので、gameScriptKeys にない値も未対応として扱う
    const supported =
      type === 'ui'
        ? registeredUi.has(key) || postOnlySupported
        : type === 'layout'
          ? Boolean(getLayoutLoader(key))
          : isGameScriptKey(key) && Boolean(getGameScriptLoader(key))
    if (!supported) unsupported.push({ type, key, origins })
  }

  return unsupported
}

/**
 * 使用機能のうち、このビルドで未登録のものを返す
 * @returns 未対応キーの一覧(空配列なら問題なし)
 */
export const findUnsupported = ({ ui, layouts, gameScripts }: PresetRequirements): UnsupportedKey[] =>
  findUnsupportedEntries([
    ...ui.map((key): RequirementEntry => ({ type: 'ui', key, origins: [] })),
    ...layouts.map((key): RequirementEntry => ({ type: 'layout', key, origins: [] })),
    ...gameScripts.map((key): RequirementEntry => ({ type: 'gameScript', key, origins: [] })),
  ]).map(({ type, key }) => ({ type, key }))

/**
 * データが、このビルドで未登録のキーを使っていないか検証する
 * (使用機能の抽出は collectRequirementEntries。Manager の一覧でも同じ抽出を使う)
 * @returns 未対応キーの一覧(空配列なら問題なし。出所つき)
 */
export const validateAgainstBuild = (data: OmikujiDataType): UnsupportedKey[] =>
  findUnsupportedEntries(collectRequirementEntries(data))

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
  // 配信画面に出ない・読み取れない場合でも原因をたどれるよう、対処つきの詳細をコンソールにも残す
  console.error(`[buildValidation] データ不一致:\n${describeUnsupportedForDeveloper(items).join('\n')}`)
  const title = translate?.('uiSettings.common.buildMismatch.title') ?? 'データが不一致です'

  // toast は実行中(OBS の配信画面など)の表示なので、配信画面向け(stage)に出す
  if (display === 'toast') notify.error(title, { text, scope: 'stage' })
  else void dialog.alert({ tone: 'error', title, text })

  // わんコメに接続できない環境では失敗するため、握りつぶす(画面表示は済んでいる)
  postSystemMessage(`❌ ${title}: ${text}`, { username: 'error', throttle }).catch(() => {
    // 接続できない環境では通知に失敗しても無視する
  })
}
