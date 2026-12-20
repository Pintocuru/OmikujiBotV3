// src/editor/stores/composables/dataLoadMessages.ts
// normalizeData の結果・例外を、エディターの言語で画面に出す
import { DataVersionError, NotOmikujiDataError, type NormalizeResult } from '@/common/migrations/index'
import { notify } from '@/common/Notice/notify'
import i18n from '@/i18n/editorI18n'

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
