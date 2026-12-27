// src/manager/services/apiServiceUtils.ts
import type { DataManagerType, DataVersionStatus, FileItem } from '@/manager/types'
import type { MetaDataType } from '@/types/core/MetaDataSchema'
import type { PresetRequirements } from '@/common/buildValidation/collectRequirements'
import { DATA_VERSION } from '@/version'
import type { ApiActionName, PresetScope } from '@server/api/actions'

/**
 * 日付文字列をフォーマットする
 */
export const formatFileDate = (dateString: string): string => {
  try {
    const date = new Date(dateString)
    if (Number.isNaN(date.getTime())) return dateString
    return date.toLocaleString('ja-JP', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateString
  }
}

// 日付のファイル名を返す
export const generateDateFileName = (): string => {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const hour = String(now.getHours()).padStart(2, '0')
  const minute = String(now.getMinutes()).padStart(2, '0')
  const second = String(now.getSeconds()).padStart(2, '0')
  return `config_${year}${month}${day}_${hour}${minute}${second}`
}

// 型定義
export interface NormalizedResponse<T> {
  code: number
  data: T
}

/**
 * APIレスポンスを正規化
 */
export function normalizeApiResponse<T>(raw: any): NormalizedResponse<T> {
  if (raw && typeof raw === 'object' && 'code' in raw && 'response' in raw) {
    return { code: raw.code, data: JSON.parse(raw.response) as T }
  }

  // codeだけある場合（エラーレスポンス）
  if (raw && typeof raw === 'object' && 'code' in raw) {
    return { code: raw.code, data: null as T }
  }

  throw new Error('APIレスポンス形式が不正です')
}

/**
 * ファイル名に .json 拡張子を確実に付与
 */
export function ensureJsonExtension(fileName: string): string {
  return fileName.endsWith('.json') ? fileName : `${fileName}.json`
}

/**
 * scope ごとの一覧 (本家 / Product)
 */
export function filesOf(state: Pick<DataManagerType, 'availableFiles' | 'productFiles'>, scope: PresetScope) {
  return scope === 'product' ? state.productFiles : state.availableFiles
}

/**
 * scope をまたいでも重ならないキー (削除中の管理・フォルダの開閉用)。本家はそのままの名前
 */
export function scopedKey(name: string, scope: PresetScope): string {
  return scope === 'data' ? name : `${scope}:${name}`
}

/**
 * エラーメッセージマップ (アクション追加時の書き忘れを型で検出する)
 */
const ERROR_MESSAGES: Record<ApiActionName, string> = {
  health: 'サーバーの接続確認に失敗しました',
  'list-preset-files': 'ファイル一覧の取得に失敗しました',
  'load-preset-file': '設定の読み込みに失敗しました',
  'load-generator': 'ジェネレーター設定の読み込みに失敗しました',
  'list-packages': 'パッケージ一覧の取得に失敗しました',
  'delete-package': 'パッケージの削除に失敗しました',
  'move-preset-file': '設定ファイルの移動に失敗しました',
  'save-preset-file': '設定の保存に失敗しました',
  'delete-preset-file': '設定ファイルの削除に失敗しました',
  'save-generator': 'ジェネレーター設定の保存に失敗しました',
  'save-omikuji': 'おみくじデータの保存に失敗しました',
  'list-game-states': 'ゲームステート一覧の取得に失敗しました',
  'load-game-state': 'ゲームステートの読み込みに失敗しました',
  'append-game-log': 'ゲームログの追記に失敗しました',
  'append-game-logs': 'ゲームログの追記に失敗しました',
  'delete-game-state': 'ゲームステートの削除に失敗しました',
  'list-score-records': '得点・チームの記録一覧の取得に失敗しました',
  'load-user-stats': 'ユーザー統計の取得に失敗しました',
  'update-user-stats': 'ユーザー統計の更新に失敗しました',
  'reset-user-stats': 'ユーザー統計のリセットに失敗しました',
  'load-users': 'ユーザーリストの取得に失敗しました',
  'add-manual-user': 'ユーザーの追加に失敗しました',
  'remove-manual-user': 'ユーザーの削除に失敗しました',
  'reset-users': 'ユーザーリストのリセットに失敗しました',
  'seed-mock-users': 'テスト用ユーザーの追加に失敗しました',
  'load-pad-status': 'ポン出しの状態の取得に失敗しました',
  'trigger-pad': 'ポン出しの発火に失敗しました',
  'set-comment-filter-rules': 'コメントフィルタールールの設定に失敗しました',
  'load-game-config': 'ゲームの設定の読み込みに失敗しました',
  'save-game-config': 'ゲームの設定の保存に失敗しました',
  'load-ai-settings': 'AI設定の読み込みに失敗しました',
  'save-ai-settings': 'AI設定の保存に失敗しました',
  'ask-ai': 'AIへの問い合わせに失敗しました',
  'load-team-settings': 'チーム設定の読み込みに失敗しました',
  'save-team-settings': 'チーム設定の保存に失敗しました',
  'save-score-record': '得点・チームの記録に失敗しました',
  'update-score-record': '記録の修正に失敗しました',
  'delete-score-record': '記録の削除に失敗しました',
  'update-team-scores': 'チームの得点の更新に失敗しました',
  'declare-winner': '優勝の宣言に失敗しました',
}

/**
 * Engine の外 (Product など) が足したアクションのエラーメッセージ
 */
const EXTENSION_ERROR_MESSAGES: Record<string, string> = {}

export function registerActionErrorMessages(messages: Record<string, string>): void {
  Object.assign(EXTENSION_ERROR_MESSAGES, messages)
}

/**
 * アクション名から失敗時のメッセージを引く (アクション名でなければ、渡された文字列をそのまま使う)
 */
export function resolveErrorMessage(actionOrMessage: string): string {
  return (
    (ERROR_MESSAGES as Record<string, string>)[actionOrMessage] ??
    EXTENSION_ERROR_MESSAGES[actionOrMessage] ??
    actionOrMessage
  )
}

/**
 * アクション名からエラーメッセージを取得
 */
export function getErrorMessage(action: string | undefined, status: number): string {
  const message = action
    ? ((ERROR_MESSAGES as Record<string, string>)[action] ?? EXTENSION_ERROR_MESSAGES[action])
    : undefined
  return message ? `${message} (${status})` : `APIリクエストに失敗しました (${status})`
}

/**
 * APIのレスポンスをファイルアイテムに変換
 */
export function toFileItem(raw: {
  name: string
  modified: string
  meta?: MetaDataType
  requirements?: PresetRequirements
}): FileItem {
  const parts = raw.name.split('/')
  const displayName = parts[parts.length - 1].replace(/\.json$/, '')
  const folder = parts.length > 1 ? parts.slice(0, -1).join('/') : null
  return {
    name: raw.name,
    displayName,
    folder,
    modified: raw.modified,
    meta: raw.meta,
    requirements: raw.requirements,
  }
}

/**
 * dataVersion をアプリの対応バージョン(DATA_VERSION)と比較する
 */
export function getDataVersionStatus(dataVersion: number): DataVersionStatus {
  if (dataVersion > DATA_VERSION) return 'unsupported'
  if (dataVersion === DATA_VERSION) return 'current'
  return dataVersion < 3 ? 'ver2' : 'ver3'
}

/**
 * 複製用の名前を作る (既存の名前と重ならないよう _copy, _copy2, ... とする)
 */
export function generateCopyName(fileName: string, existingNames: string[]): string {
  const strip = (name: string) => name.replace(/\.json$/, '').toLowerCase()
  const taken = new Set(existingNames.map(strip))
  const base = fileName.replace(/\.json$/, '')
  let candidate = `${base}_copy`
  for (let i = 2; taken.has(strip(candidate)); i++) candidate = `${base}_copy${i}`
  return candidate
}

/**
 * プリセットのファイル名・フォルダ名に使える文字か
 * server/core/utils/validation.ts の validateFileName と同じ規則(半角英数・_・-・.・空白)。
 * サーバーが 400 を返すと「接続できません」と表示されてしまうため、送る前にここで弾く
 */
export function isValidPresetName(name: string): boolean {
  const trimmed = name.trim()
  return /^[\w\-. ]+$/.test(trimmed) && !trimmed.includes('..')
}
