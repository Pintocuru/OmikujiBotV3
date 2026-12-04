// server/core/services/streamActivityService.ts
// 配信 (枠) ごとの、ユーザーのコメント数とギフト金額。プラグイン (わんコメ) が受け取ったコメントと meta から作る。
// コメント由来の名簿 (userListService の UserStatsManager) とは別に持つ。名簿のリセット (clear) の影響は受けない。
//
// - 活動マップ: userId → { userName, profileImage, tc, no, giftPrice }。更新はコメントの記録 (recordComment) だけ。外部から値を書き換える経路は作らない
// - 枠の判定: サービスごとの isLive / startTime を見て、全サービス合算で1枠とする (ルールは processMeta)
// - 保存: 枠ごとに1ファイル (data/stream-activity/<streamId>.json)。配信中は間引いて保存し、枠の切り替えと配信終了では確定保存する
import { z } from 'zod'
import type { OmikenCommentType } from '@/types/OmikenComment'
import { StreamIdSchema } from '@/types/api'
import { DIR_NAME } from '@server/core/constants'
import * as fileSystem from '@server/core/services/fileSystemService'
import { withLock } from '@server/core/utils/mutex'
import { createStreamId } from '@server/core/utils/streamId'
import { isSafeRecordKey } from '@server/core/utils/validation'

/** 保存・削除をまとめて直列にする lock の key (閲覧 API の削除も、保存と割り込み合わないよう同じ key を使う) */
export const STREAM_ACTIVITY_LOCK_KEY = 'stream-activity'
const LOCK_KEY = STREAM_ACTIVITY_LOCK_KEY

/** 配信中の保存の間隔 (ms)。コメントのたびには書かず、この間隔で間引く */
export const STREAM_ACTIVITY_SAVE_INTERVAL_MS = 3000

/** 1ユーザーの、この枠での活動 */
export interface StreamActivity {
  userName: string // コメントの最新の名前 (閲覧画面で表示する)
  profileImage: string // コメントの最新のアイコン (http(s) の URL のみ。なければ空)
  tc: number // コメントの meta の最新値 (個人コメント総数)
  no: number // コメントの meta の最新値 (この枠での個人コメント数)
  giftPrice: number // この枠でのギフト金額の累計
}

/** 活動マップ (userId → 活動) */
export type StreamActivityMap = Map<string, StreamActivity>

/** わんコメの meta (サービスごと)。一部の項目だけ届くことがあるため、どちらも省略できる */
export interface StreamMeta {
  serviceId: string
  isLive?: boolean
  startTime?: number // ms
}

/** 保存する1枠ぶん */
export interface StreamActivityFile {
  streamId: string
  users: StreamActivityMap
}

/** 開発用の活動値の入力 (名前・アイコンは省略できる) */
export type SeedActivity = { userId: string } & Pick<StreamActivity, 'tc' | 'no' | 'giftPrice'> &
  Partial<Pick<StreamActivity, 'userName' | 'profileImage'>>

/** 保存先。テストでは差し替える */
export interface StreamActivityStore {
  /** 直近に保存された枠を読む。無ければ null */
  loadLatest(): Promise<StreamActivityFile | null>
  save(file: StreamActivityFile): Promise<void>
}

interface Frame {
  id: string
  users: StreamActivityMap
}

interface ServiceState {
  isLive: boolean | undefined
  startTime: number | null
}

/**
 * 保存するアイコンは http(s) の URL のみ (GameLog の userMap と同じ)
 * base64 (コメントテスター) はファイルが膨らむので保存しない
 */
export const toStorableProfileImage = (value: string | undefined): string =>
  value && /^https?:\/\//i.test(value) ? value : ''

/**
 * コメント1件を活動マップに反映する。tc / no は meta の最新値で上書き、giftPrice は加算 (null は 0)
 * 名前は最新の値。アイコンは最新の http(s) の URL (保存できない値のときは、直前のものを残す)
 */
function applyComment(map: StreamActivityMap, omiken: OmikenCommentType): void {
  if (!isSafeRecordKey(omiken.userId)) return
  const previous = map.get(omiken.userId)
  map.set(omiken.userId, {
    userName: omiken.userName,
    profileImage: toStorableProfileImage(omiken.profileImage) || (previous?.profileImage ?? ''),
    tc: omiken.meta.tc,
    no: omiken.meta.no,
    giftPrice: (previous?.giftPrice ?? 0) + (omiken.giftPrice ?? 0),
  })
}

/** 保留していた更新 (pending) を、枠の活動マップに合流させる。規則は applyComment と同じ (tc / no は新しい値、giftPrice は加算) */
function mergeInto(base: StreamActivityMap, pending: StreamActivityMap): void {
  for (const [userId, update] of pending) {
    const previous = base.get(userId)
    base.set(userId, {
      userName: update.userName,
      profileImage: update.profileImage || (previous?.profileImage ?? ''),
      tc: update.tc,
      no: update.no,
      giftPrice: (previous?.giftPrice ?? 0) + update.giftPrice,
    })
  }
}

const idOf = (startTime: number): string => createStreamId(new Date(startTime))

export class StreamActivityTracker {
  /** awaiting: 最初の meta が届くまで (枠が分からない。更新は pending に積む) / ready: 枠が決まった */
  private phase: 'awaiting' | 'ready' = 'awaiting'
  private frame: Frame | null = null
  private pending: StreamActivityMap = new Map()
  private readonly services = new Map<string, ServiceState>() // サービスごとの、前回までの値
  private readonly liveServices = new Set<string>()
  private queue: Promise<void> = Promise.resolve() // meta の処理は1つずつ (復元・保存の途中で割り込まれないように)
  private dirty = false // 最後の保存のあとに、活動マップが変わったか
  private timer: ReturnType<typeof setTimeout> | null = null

  constructor(
    private readonly store: StreamActivityStore,
    private readonly saveIntervalMs: number = STREAM_ACTIVITY_SAVE_INTERVAL_MS,
    private readonly now: () => Date = () => new Date()
  ) {}

  /** コメントを1件記録する (userListService の recordUserComment から呼ぶ。更新はこの経路だけ) */
  recordComment(omiken: OmikenCommentType): void {
    if (this.phase === 'awaiting') {
      applyComment(this.pending, omiken)
      return
    }
    applyComment(this.frame!.users, omiken)
    this.markDirty()
  }

  /** 現在の枠の ID (枠がまだ決まっていなければ null)。閲覧 API が、進行中の枠を削除させないために使う */
  getCurrentStreamId(): string | null {
    return this.frame?.id ?? null
  }

  /** 現在の活動マップ (最初の meta が届くまでは、保留中の更新) */
  getActivity(): ReadonlyMap<string, StreamActivity> {
    return this.phase === 'awaiting' ? this.pending : this.frame!.users
  }

  /** meta を1件受け取る。処理は順番に行い、終わったら解決する (保存の失敗は記録するだけで、投げない) */
  handleMeta(meta: StreamMeta): Promise<void> {
    this.queue = this.queue
      .then(() => this.processMeta(meta))
      .catch((error) => console.error('[StreamActivity] meta の処理でエラー:', error))
    return this.queue
  }

  /**
   * meta が来ない環境 (開発サーバー) 用: プロセス起動時刻から作った枠 ID の単一枠として、すぐに確定する
   * 復元はしない (保留中の更新があれば、その枠に合流させる)
   */
  startSingleFrame(): void {
    const frame: Frame = { id: createStreamId(this.now()), users: new Map() }
    mergeInto(frame.users, this.pending)
    this.pending = new Map()
    this.frame = frame
    this.phase = 'ready'
  }

  /** 開発用のダミーユーザーの活動値を、そのまま入れる (開発サーバー専用。コメントの経路ではないので、加算ではなく置き換え。保存はしない) */
  seedActivity(users: Iterable<SeedActivity>): void {
    const target = this.phase === 'awaiting' ? this.pending : this.frame!.users
    for (const { userId, userName, profileImage, tc, no, giftPrice } of users) {
      if (isSafeRecordKey(userId)) {
        target.set(userId, {
          userName: userName ?? '',
          profileImage: toStorableProfileImage(profileImage),
          tc,
          no,
          giftPrice,
        })
      }
    }
  }

  /** 変更をいま保存する (終了時など)。終わったら解決する */
  flush(): Promise<void> {
    this.queue = this.queue.then(() => this.saveCurrent())
    return this.queue
  }

  /**
   * 枠の判定 (確定ルール)
   * - サービスごとの前回の isLive / startTime を持ち、live 中のサービスの集合で判断する。複数サービスの同時配信は、全サービス合算で1枠
   * - false→true: live 集合に加える。他に live なサービスがなければ、枠を始める (startFrame)。あれば、現枠に合流する
   * - 同じ (serviceId, startTime) で isLive=true の再送: 何もしない
   * - 同じサービスで startTime が変わった (true→true): false を挟んだものとして扱う
   * - true→false: live 集合から外す。live なサービスが1つもなくなったときだけ、確定保存する (活動データは次の開始まで保持する)
   * - 最初の meta (枠が決まっていない) だけは、保存済みの枠の復元を伴う (restore)
   */
  private async processMeta(meta: StreamMeta): Promise<void> {
    const { serviceId } = meta
    const previous = this.services.get(serviceId)
    // meta は届いた項目だけ上書きする (一部の項目だけ届いても、配信状態を失わない)
    const isLive = meta.isLive ?? previous?.isLive
    const startTime = meta.startTime ?? previous?.startTime ?? null
    this.services.set(serviceId, { isLive, startTime })
    if (isLive === undefined) return // 配信中かどうか、まだ分からない

    const wasLive = this.liveServices.has(serviceId)

    if (this.phase === 'awaiting') {
      if (isLive) this.liveServices.add(serviceId)
      await this.restore(isLive, startTime)
      return
    }

    if (!isLive) {
      this.liveServices.delete(serviceId)
      if (wasLive && this.liveServices.size === 0) await this.saveCurrent()
      return
    }

    if (wasLive && previous?.startTime === startTime) return // 再送
    if (wasLive) {
      // startTime が変わった: そのサービスの旧枠は終わったものとして扱う
      this.liveServices.delete(serviceId)
      if (this.liveServices.size === 0) await this.saveCurrent()
    }

    const hasOtherLive = this.liveServices.size > 0
    this.liveServices.add(serviceId)
    if (!hasOtherLive) await this.startFrame(startTime)
  }

  /**
   * 新しい枠を始める (他に live なサービスがないとき)。先に現枠を確定保存し、次に新枠を空の活動マップで始める
   * 枠 ID が現枠と同じなら (一時的な切断から同じ配信に戻ったときなど)、始め直さずに続ける。
   * 同じ ID で空の枠を始めると、保存済みの活動データを上書きして消してしまうため
   * startTime が分からないときも、現枠を続ける (枠の ID を作れない)
   */
  private async startFrame(startTime: number | null): Promise<void> {
    if (startTime === null) return
    const id = idOf(startTime)
    const current = this.frame!
    if (current.id === id) return

    const wasDirty = this.dirty
    this.clearTimer()
    this.dirty = false
    this.frame = { id, users: new Map() } // 切り替えは先に行う (保存を待つ間のコメントは、新枠に入れる)
    if (wasDirty) await this.persist(current)
  }

  /**
   * 最初の meta で、枠を決める (起動直後は枠を特定できる meta がまだ無いため)
   * - 最初の観測が live: startTime から枠 ID を作る。直近に保存された枠の ID と一致すれば、その枠を復元して続ける。一致しなければ新枠
   * - 最初の観測が非 live (startTime も分からないとき含む): 直近に保存された枠を復元する (無ければ、いまの時刻から新枠)
   * どちらも、最初の meta までに積んだ更新 (pending) を、最後に合流させる
   */
  private async restore(isLive: boolean, startTime: number | null): Promise<void> {
    let latest: StreamActivityFile | null = null
    try {
      latest = await this.store.loadLatest() // 読んでいる間のコメントは、まだ pending に積まれる
    } catch (error) {
      console.error('[StreamActivity] 保存済みの枠を読めませんでした。新しい枠から始めます:', error)
    }

    let frame: Frame
    if (isLive && startTime !== null) {
      const id = idOf(startTime)
      frame = { id, users: latest?.streamId === id ? new Map(latest.users) : new Map() }
    } else if (latest) {
      frame = { id: latest.streamId, users: new Map(latest.users) }
    } else {
      frame = { id: createStreamId(this.now()), users: new Map() }
    }

    // ここから先は await を挟まない (復元と pending の合流のあいだに、コメントが入り込まないように)
    const hasPending = this.pending.size > 0
    mergeInto(frame.users, this.pending)
    this.pending = new Map()
    this.frame = frame
    this.phase = 'ready'
    if (hasPending) this.markDirty()
  }

  /** 現枠に変更があれば、いま保存する */
  private async saveCurrent(): Promise<void> {
    this.clearTimer()
    if (!this.frame || !this.dirty) return
    const frame = this.frame
    this.dirty = false
    if (!(await this.persist(frame)) && this.frame === frame) this.dirty = true // 失敗したら、次の保存でやり直す
  }

  /** 1枠を保存する。失敗しても投げず、false を返す (配信中は止めない) */
  private async persist(frame: Frame): Promise<boolean> {
    const file: StreamActivityFile = { streamId: frame.id, users: new Map(frame.users) } // 保存を待つ間に変わっても、渡した時点の内容を書く
    try {
      await withLock(LOCK_KEY, () => this.store.save(file))
      return true
    } catch (error) {
      console.error(`[StreamActivity] 枠 ${frame.id} を保存できませんでした:`, error)
      return false
    }
  }

  private markDirty(): void {
    this.dirty = true
    if (this.timer) return
    this.timer = setTimeout(() => {
      this.timer = null
      this.queue = this.queue.then(() => this.saveCurrent())
    }, this.saveIntervalMs)
    this.timer.unref?.() // 保存を待つだけで、プロセスの終了を止めない
  }

  private clearTimer(): void {
    if (this.timer) clearTimeout(this.timer)
    this.timer = null
  }
}

// ---------------------------------------------------------------------------
// ファイルへの保存 (userStatsHandler と同じ data 配下 + lock)
// ---------------------------------------------------------------------------

/** 保存ファイル (server/data/stream-activity/<streamId>.json) の形。ファイル名が枠 ID */
// userName / profileImage は後から足した項目。無い過去のファイルも読めるよう、任意 (既定は空) にしている
export const StreamActivityFileSchema = z.object({
  streamId: StreamIdSchema,
  users: z.record(
    z.string(),
    z.object({
      userName: z.string().default(''),
      profileImage: z.string().default(''),
      tc: z.number(),
      no: z.number(),
      giftPrice: z.number(),
    })
  ),
})

export const toFileName = (streamId: string) => `${streamId}.json`

/** 読めないファイルは、次の保存で上書きされて消えないよう、別名に退避する (退避先は枠 ID として読まれない名前) */
async function backupUnreadableFile(streamId: string, cause: unknown): Promise<void> {
  const backupName = toFileName(streamId).replace(/\.json$/, `.corrupt-${Date.now()}.json`)
  console.error(`[StreamActivity] ${toFileName(streamId)} を読めません。${backupName} に退避します:`, cause)
  try {
    await fileSystem.moveFile(DIR_NAME.streamActivity, toFileName(streamId), backupName)
  } catch (error) {
    console.error('[StreamActivity] 読めないファイルを退避できませんでした:', error)
  }
}

/** ファイルへの保存 (テスト用に export) */
export const streamActivityFileStore: StreamActivityStore = {
  async loadLatest() {
    const files = await fileSystem.getFileList(DIR_NAME.streamActivity, {
      withMeta: false,
      recursive: false,
      readOnly: true,
    })
    // 枠 ID は日時なので、文字列で並べた最後が直近
    const latestId = files
      .map((file) => file.name)
      .filter((name) => !name.includes('/') && name.endsWith('.json'))
      .map((name) => name.replace(/\.json$/, ''))
      .filter((id) => StreamIdSchema.safeParse(id).success)
      .sort()
      .at(-1)
    if (!latestId) return null

    try {
      const file = StreamActivityFileSchema.parse(
        await fileSystem.loadFile(DIR_NAME.streamActivity, toFileName(latestId))
      )
      const users: StreamActivityMap = new Map()
      for (const [userId, activity] of Object.entries(file.users)) {
        if (isSafeRecordKey(userId)) users.set(userId, activity)
      }
      return { streamId: latestId, users }
    } catch (error: any) {
      if (error?.code !== 'ENOENT') await backupUnreadableFile(latestId, error)
      return null
    }
  },

  async save({ streamId, users }) {
    const file = { streamId, users: Object.fromEntries(users) }
    await fileSystem.saveFile(DIR_NAME.streamActivity, toFileName(streamId), JSON.stringify(file))
  },
}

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
