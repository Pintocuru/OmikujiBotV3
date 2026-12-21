// src/editor/stores/composables/dataLoadMessages.ts
// normalizeData の結果・例外を、エディターの言語で画面に出す
import { DataVersionError, NotOmikujiDataError, type NormalizeResult } from '@/common/migrations/index'
import { notify } from '@/common/Notice/notify'
import { isDev } from '@/common/AppEnv'
import {
  repairUnsupportedLayout,
  reportDataMismatch,
  validateAgainstBuild,
  type UnsupportedKey,
} from '@/common/buildValidation/validateAgainstBuild'
import type { OmikujiDataType } from '@/types/OmikujiData'
import i18n from '@/i18n/editorI18n'

export const translateBuildMismatch = (key: string, values?: Record<string, string>) =>
  String(i18n.global.t(key, values ?? {}))

/** 読み込みの例外を、画面に出す文言にする */
export function describeDataError(error: unknown): string {
  if (error instanceof DataVersionError) {
    return String(
      i18n.global.t('dataOperation.newerVersion', { incoming: error.incomingVersion, current: error.appVersion })
    )
  }
  if (error instanceof NotOmikujiDataError) return String(i18n.global.t('dataOperation.notOmikujiData'))
  return String(error)
}

/** 旧形式のデータを変換したときに知らせる */
export function notifyDataMigrated(migration: NormalizeResult['migration']): void {
  if (!migration) return
  notify.warning(String(i18n.global.t('dataOperation.migrated.title')), {
    text: String(i18n.global.t('dataOperation.migrated.text', migration)),
  })
}

type BuildGuardResult =
  | { accepted: false }
  | { accepted: true; unsupported: UnsupportedKey[]; repairedLayout: { from: string; to: string } | undefined }

/**
 * このビルドで未対応のキー(gameScript など)を含むデータを受け付けてよいか確認する(読み込み・マージ共通)
 * - 開発時(isDev)は、未登録レイアウトを既定へ寄せ、未対応キーがあっても受け付ける(呼び出し側で警告)
 * - 製品版は、未対応キーがあれば不一致を画面に出して受け付けない
 */
export function guardAgainstBuild(data: OmikujiDataType): BuildGuardResult {
  const repairedLayout = isDev ? repairUnsupportedLayout(data) : undefined
  const unsupported = validateAgainstBuild(data)
  if (unsupported.length > 0 && !isDev) {
    reportDataMismatch(unsupported, { translate: translateBuildMismatch })
    return { accepted: false }
  }
  return { accepted: true, unsupported, repairedLayout }
}
