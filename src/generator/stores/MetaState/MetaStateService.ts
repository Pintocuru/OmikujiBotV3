// src/generator/stores/MetaState/MetaStateService.ts
import { shallowReactive } from 'vue'
import { MetaFetchStatus, MetaUpdateEvent, NormalizedMeta, ServiceMetaStoreType } from '@/types/generator'
import { retryUntilSuccess } from '@/sdk/connection/retryUntilSuccess'
import { ServiceMetaWatcher } from '@/sdk/subscribe/GetServiceMeta'
import { isDev } from '@/common/AppEnv'
import { META_OFFLINE_GRACE_MS } from '@/generator/GeneratorConstants'
import { ServiceMeta } from '@onecomme.com/onesdk/types/Service'

const DEV_DEFAULT_META: NormalizedMeta = {
  isLive: false,
  upVote: 34,
  viewer: 52,
  follower: 4567,
  startTime: Date.now(),
}

/** 外から読む値 (Vue のリアクティブな状態として持つ) */
type MetaState = {
  current: NormalizedMeta | null
  previous: NormalizedMeta | null
  peak: { upVote: number; viewer: number }
  status: MetaFetchStatus
  lastError: unknown | null
}

export class ServiceMetaStore implements ServiceMetaStoreType {
  private static instance: ServiceMetaStore | null = null
  /**
   * 現在値・ピーク・ステータスは、Vue のリアクティブな状態として持つ。
   * getCurrent() などを computed / watch の中で読めば、値が変わったときに画面へ反映される。
   * (値は新しいオブジェクトで差し替えるので、shallow で足りる)
   * 遷移を知りたいとき (配信が始まった瞬間など、前回の値との比較が要るとき) は subscribe を使う。
   */
  private readonly state = shallowReactive<MetaState>({
    current: null,
    previous: null,
    peak: { upVote: 0, viewer: 0 },
    status: 'idle',
    lastError: null,
  })
  private subscribers: Array<(meta: MetaUpdateEvent) => void> = []
  private errorSubscribers: Array<(error: unknown) => void> = []
  private isVirtual = false // 仮想配信パネルから値を上書き中(配信が始まるまで実データで上書きしない)
  private offlineTimer: ReturnType<typeof setTimeout> | null = null // 配信中→非配信を反映するまでの猶予タイマー
  private pendingOffline: ServiceMeta | null = null // 猶予のあいだに届いた、最新の「配信していない」メタ

  private started = false
  private cancelRetry: (() => void) | null = null // OneSDK への最初の接続の再試行をやめる関数

  /**
   * メタステートサービスのインスタンスを取得する (接続はしない。値の読み取り・購読だけ)
   */
  static getInstance() {
    if (!this.instance) this.instance = new ServiceMetaStore()
    return this.instance
  }

  /**
   * インスタンスを取得し、メタの受信を始める (すでに始めていれば何もしない)
   */
  static connect() {
    const store = this.getInstance()
    store.start()
    return store
  }

  /**
   * メタステートサービスのコンストラクタ (副作用なし)
   */
  private constructor() {
    // 接続は start() で行う
  }

  /**
   * メタの受信を始める。何度呼んでも、始めるのは1回だけ
   */
  start(): void {
    if (this.started) return
    this.started = true
    this.initialize().catch((e) => this.notifyError(e))
  }

  /**
   * メタの受信を止める (再試行・猶予タイマーも止める)。もう一度 start() すれば再開できる
   */
  dispose(): void {
    this.started = false
    this.cancelRetry?.()
    this.cancelRetry = null
    this.clearOfflineTimer()
    if (!isDev) ServiceMetaWatcher.getInstance().stop()
    this.setStatus('idle')
  }

  /**
   * メタステートサービスの初期化
   */
  private async initialize() {
    this.setStatus('loading')

    if (isDev) {
      // 開発モード: ダミーデータで即座に ready にする
      this.handleMeta(DEV_DEFAULT_META)
      this.setStatus('ready')
      return
    }

    const service = ServiceMetaWatcher.getInstance()
    const onMeta = (raw: ServiceMeta[]) => {
      try {
        // 配信中のサービスの先頭を使う(いなければ先頭)
        const incoming = raw.find((meta) => meta.isLive) ?? raw[0] ?? null
        if (this.isVirtual) {
          if (!incoming?.isLive) return // 仮想中は、実際に配信が始まるまで値を保つ
          this.isVirtual = false
        }
        if (this.shouldHoldLive(incoming)) return
        this.handleMeta(this.normalize(incoming))
        if (this.state.status === 'loading') this.setStatus('ready')
      } catch (e) {
        this.notifyError(e)
      }
    }

    const result = await service.fetchMeta(onMeta)
    if (!result.ok) {
      // OneSDK に接続できない(わんコメ未起動など)。状態は 'loading'(取得できていない)のまま、つながるまで裏で再試行する。
      // 通知はしない(HTTP が使えない環境でも失敗が連鎖しないよう、受信の状態は画面のインジケーターで伝える)
      console.warn('[MetaStateService] OneSDK に接続できません。つながるまで再試行します')
      this.cancelRetry = retryUntilSuccess(async () => (await service.fetchMeta(onMeta)).ok)
    }
  }

  /**
   * ステータスの更新
   */
  private setStatus(next: MetaFetchStatus) {
    this.state.status = next
  }

  /**
   * 配信中から非配信への切り替えを、すぐには反映しない
   * META_OFFLINE_GRACE_MS のあいだに配信中へ戻らなければ、そのとき届いている最新の値で反映する。
   * 一時的な揺らぎ(再接続など)で「配信終了→開始」と判断され、配信開始のリセットが走るのを防ぐ。
   * @returns true のあいだは、届いた値を反映せず前回の値を保つ
   */
  private shouldHoldLive(incoming: ServiceMeta | null): boolean {
    if (incoming?.isLive || !this.state.current?.isLive) {
      this.clearOfflineTimer()
      return false
    }
    this.pendingOffline = incoming
    if (!this.offlineTimer) {
      this.offlineTimer = setTimeout(() => {
        this.offlineTimer = null
        const offline = this.pendingOffline
        this.pendingOffline = null
        try {
          this.handleMeta(this.normalize(offline))
        } catch (e) {
          this.notifyError(e)
        }
      }, META_OFFLINE_GRACE_MS)
    }
    return true
  }

  private clearOfflineTimer() {
    if (this.offlineTimer) clearTimeout(this.offlineTimer)
    this.offlineTimer = null
    this.pendingOffline = null
  }

  /**
   * メタの更新
   */
  private handleMeta(normalized: NormalizedMeta) {
    this.clearOfflineTimer()
    // 新しい配信が始まったら、前の配信のピークは持ち越さない (greaterThanPeak が前の配信のピークを超えるまで発火しなくなるため)
    if (this.state.current && !this.state.current.isLive && normalized.isLive) {
      this.state.peak = { upVote: 0, viewer: 0 }
    }
    this.state.previous = this.state.current
    this.state.current = normalized

    const peakChanged = this.updatePeak(normalized)
    this.notifySubscribers(peakChanged)
  }

  /**
   * サービスメタを正規化されたメタに変換する
   */
  private normalize(raw: ServiceMeta | null): NormalizedMeta {
    return {
      isLive: raw?.isLive ?? false,
      upVote: this.toNumber(raw?.upVote),
      viewer: this.toNumber(raw?.viewer),
      follower: this.toNumber(raw?.subscriberCount ?? raw?.follower),
      startTime: raw?.startTime ?? null,
    }
  }

  /**
   * ピークの更新
   */
  private updatePeak(meta: NormalizedMeta) {
    const { peak } = this.state
    const peakChanged = {
      upVote: meta.upVote > peak.upVote,
      viewer: meta.viewer > peak.viewer,
    }

    // 新しいオブジェクトで差し替える (通知した event が、あとから書き換わらないようにもなる)
    if (peakChanged.upVote || peakChanged.viewer) {
      this.state.peak = {
        upVote: peakChanged.upVote ? meta.upVote : peak.upVote,
        viewer: peakChanged.viewer ? meta.viewer : peak.viewer,
      }
    }

    return peakChanged
  }

  /**
   * サブスクライバーに通知する
   */
  private notifySubscribers(peakChanged: { upVote: boolean; viewer: boolean }) {
    const { current, previous, peak } = this.state
    if (!current) return

    const event: MetaUpdateEvent = { current, previous, peak, peakChanged }

    for (const fn of this.subscribers) {
      try {
        fn(event)
      } catch (e) {
        console.error('Meta subscriber error', e)
      }
    }
  }

  /**
   * メタ更新の購読
   */
  subscribe(fn: (meta: MetaUpdateEvent) => void): () => void {
    this.subscribers.push(fn)
    return () => {
      this.subscribers = this.subscribers.filter((f) => f !== fn)
    }
  }

  /**
   * 数値に変換する
   */
  private toNumber(value: unknown) {
    const n = Number(value)
    return Number.isFinite(n) ? n : 0
  }

  /**
   * エラー通知
   */
  private notifyError(error: unknown) {
    this.state.lastError = error
    this.setStatus('error')
    console.error('[MetaStateService]', error)

    for (const fn of this.errorSubscribers) {
      try {
        fn(error)
      } catch {}
    }
  }

  /**
   * エラー購読
   */
  subscribeError(fn: (error: unknown) => void) {
    this.errorSubscribers.push(fn)
    return () => {
      this.errorSubscribers = this.errorSubscribers.filter((f) => f !== fn)
    }
  }

  /**
   * ステータスの取得
   */
  getStatus(): MetaFetchStatus {
    return this.state.status
  }

  /**
   * エラーの取得
   */
  getLastError(): unknown {
    return this.state.lastError
  }

  /**
   * メタの取得
   */
  getCurrent(): NormalizedMeta | null {
    return this.state.current
  }

  /**
   * ピークの取得
   */
  getPeak() {
    return { ...this.state.peak }
  }

  /**
   * 仮想配信パネル用: NormalizedMeta を部分的に上書きして subscriber に通知する
   * - 配信中(isLive=true)は実データを優先するため何もしない
   */
  _devSetMeta(partial: Partial<NormalizedMeta>) {
    const base = this.state.current ?? DEV_DEFAULT_META
    if (base.isLive) return
    this.isVirtual = true
    this.handleMeta({ ...base, ...partial, isLive: false })
  }

  /**
   * 仮想配信パネル用: 仮想の値をやめて、次回の取得から実データに戻す
   */
  _devReleaseMeta() {
    this.isVirtual = false
  }
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => ServiceMetaStore.getInstance().dispose())
}
