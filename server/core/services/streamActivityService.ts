// server/core/services/streamActivityService.ts
// 配信 (枠) ごとの、ユーザーのコメント数とギフト金額。プラグイン (わんコメ) が受け取ったコメントと meta から作る。
// コメント由来の名簿 (userListService の UserStatsManager) とは別に持つ。名簿のリセット (clear) の影響は受けない。
//
// - 枠の判定・活動マップ・間引き保存: streamActivityTracker.ts
// - ファイルへの保存: streamActivityFileStore.ts
// - このファイル: サーバー内で1つ持つ Tracker と、プラグインの入力の変換 (外部から使うのは、ここだけ)
import type { OmikenCommentType } from '@/types/OmikenComment'
import {
  StreamActivityTracker,
  type SeedActivity,
  type StreamActivity,
  type StreamMeta,
} from '@server/core/services/streamActivityTracker'
import { createOffAirStreamId } from '@/common/StreamId'
import { streamActivityFileStore } from '@server/core/services/streamActivityFileStore'

// ---------------------------------------------------------------------------
// サーバー内で1つ持つ枠管理 (プラグイン・開発サーバー共通)
// ---------------------------------------------------------------------------

const tracker = new StreamActivityTracker(streamActivityFileStore)

/** コメントを1件記録する (userListService の recordUserComment から呼ぶ) */
export const recordStreamActivity = (omiken: OmikenCommentType): void => tracker.recordComment(omiken)

/** 現在の枠の活動マップ (buildUserList に渡す) */
export const getStreamActivity = (): ReadonlyMap<string, StreamActivity> => tracker.getActivity()

/** 開発サーバー: meta が来ないので、プロセス起動時刻から作った単一枠にする */
export const startSingleStreamActivity = (): void => tracker.startSingleFrame()

/** 開発サーバー: ダミーユーザーの活動値を入れる */
export const seedStreamActivity = (users: Iterable<SeedActivity>): void => tracker.seedActivity(users)

/** 現在の枠の ID (閲覧 API の削除で、進行中の枠を守るために使う。枠がまだ決まっていなければ null) */
export const getCurrentStreamActivityId = (): string | null => tracker.getCurrentStreamId()

/**
 * GameLog を記録する配信ID を決める (記録する側は決めない)
 * - 配信中: 現在の枠の ID (全 UI 共通で同じファイルに入る)
 * - 配信外 (meta が来ていない環境を含む): その日の日付で1ファイル ('YYYYMMDD-off')
 * meta の処理中 (起動直後の復元など) は、終わるのを待ってから決める
 */
export async function resolveGameLogStreamId(now: Date = new Date()): Promise<string> {
  await tracker.settled()
  return tracker.getLiveStreamId() ?? createOffAirStreamId(now)
}

/**
 * プラグインの subscribe('meta', ...) の引数を、枠管理の入力に変換する (引数の解釈はここだけ)
 * わんコメの meta の配信 (PublishActions['meta']) と同じ形 { service: { id }, data: { isLive, startTime } } を想定している。
 * 実地のログで形が違うと分かったら、ここだけ直す。読み取れないときは何もしない
 */
export function toStreamMeta(payload: unknown): StreamMeta | null {
  const { service, data } = (payload ?? {}) as { service?: { id?: unknown }; data?: Record<string, unknown> }
  if (service?.id === undefined || service.id === null || !data || typeof data !== 'object') return null

  const meta: StreamMeta = { serviceId: String(service.id) }
  if (typeof data.isLive === 'boolean') meta.isLive = data.isLive
  if (typeof data.startTime === 'number' && Number.isFinite(data.startTime) && data.startTime > 0) {
    // 秒で届いたときも ms にそろえる (1e11 ms は 1973 年。ms として読める値はこれより大きい)
    meta.startTime = data.startTime < 1e11 ? data.startTime * 1000 : data.startTime
  }
  return meta
}

/** プラグインから meta を受け取る (subscribe('meta') の引数をそのまま渡す) */
export function recordServiceMeta(payload: unknown): void {
  const meta = toStreamMeta(payload)
  if (meta) void tracker.handleMeta(meta)
}
