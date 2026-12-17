// src/common/migrations/index.ts
import { OmikujiDataSchema, OmikujiDataType } from '@/types/OmikujiData'
import { collectParseIssues, ParseIssue } from '@/types/core/ParseIssues'
import { notify } from '@/common/Notice/notify'
import { APP_VERSION, DATA_VERSION } from '@/version'
import { ensureSampleCharacters } from './ensureSampleCharacters'
import { migrateV2ToV3 } from './v2ToV3'

/** これ未満の dataVersion は旧形式（v2 以前）。v3 の形式へ変換が必要 */
const LEGACY_DATA_VERSION_LIMIT = 3

/** データの dataVersion を数値で取得する。存在しない場合は v1 と見なす */
function getDataVersion(data: unknown): number {
  const v = (data as any)?.meta?.dataVersion
  return typeof v === 'number' ? v : 1
}

/**
 * おみくじデータとして読めるもの(meta を持つオブジェクト)かどうか
 * omikujiData.js が無い・読めない場合の window.omikujiData(undefined)はここで弾かれる
 */
export function isOmikujiDataLike(data: unknown): boolean {
  return !!data && typeof data === 'object' && 'meta' in data
}

/** 読み込み結果。issues は、検証で除外した要素・既定値に戻したフィールド(空なら全て正常) */
export interface NormalizeResult {
  data: OmikujiDataType
  issues: ParseIssue[]
}

/**
 * データを現在のアプリのバージョンに合わせてマイグレーションする
 * 不正な要素は除外して読み込みを続け、除外した内容を issues で返す
 */
export function normalizeData(data: unknown): NormalizeResult {
  // データにメタ情報がなければ、初期データとして扱う
  if (!isOmikujiDataLike(data)) {
    // OmikujiDataSchemaのデフォルト値を返す
    return {
      data: ensureSampleCharacters(
        OmikujiDataSchema.parse({
          meta: {
            generatorName: 'omikuji-bot',
            generatorVersion: APP_VERSION,
            dataVersion: DATA_VERSION,
          },
        })
      ),
      issues: [],
    }
  }

  // 読み込むデータが現在よりも新しい場合
  const incomingVersion = getDataVersion(data)
  if (incomingVersion > DATA_VERSION) {
    const msg = `このデータは v${incomingVersion} 形式です。\nこのアプリ（v${DATA_VERSION}）では読み込めません。`
    notify.error('読み込みエラー', { text: msg })
    throw new Error(msg)
  }

  // まずは生データをそのまま使う
  let updatedData: any = { ...(data as object) }

  /**
   * マイグレーション実行
   * v2 -> v3 : events/assets/ui へのネスト、キー名の変更、廃止項目の削除
   * (出力は現行の形式。v3 のデータはここでは変換しない)
   */
  if (incomingVersion < LEGACY_DATA_VERSION_LIMIT) {
    console.log(`Migrating data from v${incomingVersion} to v${LEGACY_DATA_VERSION_LIMIT}...`)
    updatedData = migrateV2ToV3(updatedData)
    notify.warning('古いバージョンのデータを変換しました', {
      text: `v${incomingVersion} → v${LEGACY_DATA_VERSION_LIMIT} 形式に変換し、廃止された項目は破棄しました。`,
    })
  }

  // スキーマで保証
  const parsed = collectParseIssues(() =>
    OmikujiDataSchema.parse({
      ...updatedData,
      meta: {
        ...updatedData.meta,
        generatorVersion: APP_VERSION,
        dataVersion: DATA_VERSION,
      },
    })
  )
  return { data: ensureSampleCharacters(parsed.data), issues: parsed.issues }
}
