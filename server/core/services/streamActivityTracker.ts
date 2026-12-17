// server/core/services/streamActivityTracker.ts
// 配信 (枠) ごとの、ユーザーのコメント数とギフト金額。プラグイン (わんコメ) が受け取ったコメントと meta から作る。
// コメント由来の名簿 (userListService の UserStatsManager) とは別に持つ。名簿のリセット (clear) の影響は受けない。
//
// - 活動マップ: userId → { userName, profileImage, tc, no, giftPrice }。更新はコメントの記録 (recordComment) だけ。外部から値を書き換える経路は作らない
// - 枠の判定: サービスごとの isLive / startTime を見て、全サービス合算で1枠とする (ルールは processMeta)
// - 保存: 枠ごとに1ファイル (data/stream-activity/<streamId>.json)。配信中は間引いて保存し、枠の切り替えと配信終了では確定保存する
// - ファイルの読み書きは streamActivityFileStore.ts、サーバー内の単一インスタンスとプラグイン入力の変換は streamActivityService.ts
import type { OmikenCommentType } from '@/types/OmikenComment'
import { withLock } from '@server/core/utils/mutex'
import { createStreamId } from '@/common/StreamId'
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
  tc: number // 個人コメント総数 (meta の絶対値、なければ観測した分だけ数えた値)
  no: number // この枠での個人コメント数 (meta の絶対値、なければ枠内で数えた値)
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
 * 1ユーザーぶんの更新を、活動マップに合流させる (活動の更新規則は、ここだけに持つ)
 * 名前・tc・no は更新の値で上書き、giftPrice は加算。アイコンは更新に http(s) の URL があればそれ、なければ直前のものを残す
 */
function mergeOne(map: StreamActivityMap, userId: string, update: StreamActivity): void {
  const previous = map.get(userId)
  map.set(userId, {
    userName: update.userName,
    profileImage: update.profileImage || (previous?.profileImage ?? ''),
    tc: update.tc,
    no: update.no,
    giftPrice: (previous?.giftPrice ?? 0) + update.giftPrice,
  })
}

/**
 * コメント1件を活動マップに反映する (giftPrice は加算。null は 0。保存できないアイコンは、直前のものを残す)
 * tc / no は、meta に正の値があれば絶対値として使い、なければ前回値 +1 で数える。
 * meta の絶対値が前回値 +1 より小さいときは前回値 +1 を使う (今回のコメントを数え漏らさないため)
 */
function applyComment(map: StreamActivityMap, omiken: OmikenCommentType): void {
  if (!isSafeRecordKey(omiken.userId)) return
  const previous = map.get(omiken.userId)
  const counted = (metaValue: number, previousValue: number | undefined): number =>
    Math.max(metaValue, (previousValue ?? 0) + 1)
  map.set(omiken.userId, {
    userName: omiken.userName,
    profileImage: toStorableProfileImage(omiken.profileImage) || (previous?.profileImage ?? ''),
    tc: counted(omiken.meta.tc, previous?.tc),
    no: counted(omiken.meta.no, previous?.no),
    giftPrice: (previous?.giftPrice ?? 0) + (omiken.giftPrice ?? 0),
  })
}

/** 保留していた更新 (pending) を、枠の活動マップに合流させる。規則は applyComment と同じ */
function mergeInto(base: StreamActivityMap, pending: StreamActivityMap): void {
  for (const [userId, update] of pending) mergeOne(base, userId, update)
}

const idOf = (startTime: number): string => createStreamId(new Date(startTime))

export class StreamActivityTracker {
  /** awaiting: 最初の meta が届くまで (枠が分からない。更新は pending に積む) / ready: 枠が決まった */
  private phase: 'awaiting' | 'ready' = 'awaiting'
  private frame: Frame | null = null
  /** 枠が決まるまでに届いたコメント (枠が決まったら、復元した活動マップの上に順に反映する) */
  private pendingComments: OmikenCommentType[] = []
  /** 枠が決まるまでに入れられた開発用ダミー値 */
  private pendingSeeds: StreamActivityMap = new Map()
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
      this.pendingComments.push(omiken)
      return
    }
    applyComment(this.frame!.users, omiken)
    this.markDirty()
  }

  /** 現在の枠の ID (枠がまだ決まっていなければ null)。閲覧 API が、進行中の枠を削除させないために使う */
  getCurrentStreamId(): string | null {
    return this.frame?.id ?? null
  }

  /**
   * 配信中の枠の ID (配信中でなければ null)。GameLog の記録の振り分けに使う
   * getCurrentStreamId は配信終了後も枠を保持するので、配信中かどうかはこちらで見る (live なサービスが1つ以上あるときだけ返す)。
   * meta が来ない環境 (開発サーバー) の単一枠も、配信中ではないので null
   */
  getLiveStreamId(): string | null {
    return this.phase === 'ready' && this.liveServices.size > 0 ? this.frame!.id : null
  }

  /** いま受け付けている meta の処理 (復元・保存を含む) がすべて終わったら解決する。起動直後の取りこぼしを避けるために、振り分けの前に待つ */
  settled(): Promise<void> {
    return this.queue
  }

  /** 現在の活動マップ (最初の meta が届くまでは、保留中のコメントとダミー値から作る) */
  getActivity(): ReadonlyMap<string, StreamActivity> {
    if (this.phase !== 'awaiting') return this.frame!.users
    const view: StreamActivityMap = new Map(this.pendingSeeds)
    for (const omiken of this.pendingComments) applyComment(view, omiken)
    return view
  }

  /** 保留中のダミー値とコメントを、枠の活動マップに反映する (コメントは順に反映するので、meta の絶対値と自前カウントが混ざっても二重計上しない) */
  private applyPending(users: StreamActivityMap): boolean {
    const hasPending = this.pendingSeeds.size > 0 || this.pendingComments.length > 0
    mergeInto(users, this.pendingSeeds)
    for (const omiken of this.pendingComments) applyComment(users, omiken)
    this.pendingSeeds = new Map()
    this.pendingComments = []
    return hasPending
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
    this.applyPending(frame.users)
    this.frame = frame
    this.phase = 'ready'
  }

  /** 開発用のダミーユーザーの活動値を、そのまま入れる (開発サーバー専用。コメントの経路ではないので、加算ではなく置き換え。保存はしない) */
  seedActivity(users: Iterable<SeedActivity>): void {
    const target = this.phase === 'awaiting' ? this.pendingSeeds : this.frame!.users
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
    const hasPending = this.applyPending(frame.users)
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
