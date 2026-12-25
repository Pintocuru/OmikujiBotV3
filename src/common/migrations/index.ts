// src/common/migrations/index.ts
import { OmikujiDataSchema, OmikujiDataType } from '@/types/OmikujiData'
import { collectParseIssues, ParseIssue } from '@/types/core/ParseIssues'
import { APP_VERSION, DATA_VERSION } from '@/version'
import { ensureSampleCharacters } from './ensureSampleCharacters'
import { migrateV2ToV3 } from './v2ToV3'

/** これ未満の dataVersion は旧形式（v2 以前）。v3 の形式へ変換が必要 */
const LEGACY_DATA_VERSION_LIMIT = 3

/** このアプリより新しい形式のデータ (読み込めない)。画面に出す文言は、呼び出し側が言語に合わせて作る */
export class DataVersionError extends Error {
  constructor(
    readonly incomingVersion: number,
    readonly appVersion: number
  ) {
    super(`This data is in v${incomingVersion} format and cannot be loaded by this app (v${appVersion}).`)
    this.name = 'DataVersionError'
  }
}

/** 旧い v3 形式のデータ。アプリ内では変換しないので読み込まない (beta 版は互換性を保証しない) */
export class OutdatedDataError extends Error {
  constructor(readonly incomingVersion: number) {
    super(
      `This data is in an old beta format (v${incomingVersion}) and cannot be loaded. ` +
        `古い beta 版のデータ形式 (v${incomingVersion}) のため読み込めません。`
    )
    this.name = 'OutdatedDataError'
  }
}

/** おみくじデータではない入力 (meta が無い・オブジェクトではない)。画面に出す文言は、呼び出し側が作る */
export class NotOmikujiDataError extends Error {
  constructor() {
    super('This is not OmikujiBot data (meta is missing).')
    this.name = 'NotOmikujiDataError'
  }
}

/** データの dataVersion を数値で取得する。存在しない場合は v1 と見なす */
function getDataVersion(data: unknown): number {
  const v = (data as { meta?: { dataVersion?: unknown } } | null)?.meta?.dataVersion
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
  /** 旧形式 (v2 以前) から変換したときの、変換前後の dataVersion。変換していなければ null (知らせるかどうかは呼び出し側が決める) */
  migration: { from: number; to: number } | null
}

export interface NormalizeOptions {
  /**
   * true: おみくじデータではない入力 (undefined など) を、初期データとして扱う (omikujiData.js が無いときの起動用)
   * false (既定): NotOmikujiDataError を投げる (ユーザーが選んだファイルが違うとき、黙って空のデータにしないため)
   */
  allowEmpty?: boolean
}

/** 初期データ (OmikujiDataSchema の既定値 + サンプルキャラクター) */
export function createInitialData(): OmikujiDataType {
  return ensureSampleCharacters(
    OmikujiDataSchema.parse({
      meta: {
        generatorName: 'omikuji-bot',
        generatorVersion: APP_VERSION,
        dataVersion: DATA_VERSION,
      },
    })
  )
}

/**
 * データを現在のアプリのバージョンに合わせてマイグレーションする
 * 不正な要素は除外して読み込みを続け、除外した内容を issues で返す
 */
export function normalizeData(data: unknown, options: NormalizeOptions = {}): NormalizeResult {
  if (!isOmikujiDataLike(data)) {
    if (!options.allowEmpty) throw new NotOmikujiDataError()
    return { data: createInitialData(), issues: [], migration: null }
  }

  // 読み込むデータが現在よりも新しい場合
  const incomingVersion = getDataVersion(data)
  if (incomingVersion > DATA_VERSION) throw new DataVersionError(incomingVersion, DATA_VERSION)

  // v3 の旧形式は、そのまま読むと接続先などが黙って落ちるので止める
  if (incomingVersion >= LEGACY_DATA_VERSION_LIMIT && incomingVersion < DATA_VERSION) {
    throw new OutdatedDataError(incomingVersion)
  }

  // まずは生データをそのまま使う
  let updatedData: Record<string, any> = { ...(data as object) }
  let migration: NormalizeResult['migration'] = null

  /**
   * マイグレーション実行
   * v2 -> v3 : events/assets/ui へのネスト、キー名の変更、廃止項目の削除
   * (出力は現行の形式。v3 のデータはここでは変換しない)
   */
  if (incomingVersion < LEGACY_DATA_VERSION_LIMIT) {
    console.log(`Migrating data from v${incomingVersion} to v${LEGACY_DATA_VERSION_LIMIT}...`)
    updatedData = migrateV2ToV3(updatedData)
    migration = { from: incomingVersion, to: LEGACY_DATA_VERSION_LIMIT }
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
  return { data: ensureSampleCharacters(parsed.data), issues: parsed.issues, migration }
}
