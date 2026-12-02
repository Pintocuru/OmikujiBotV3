// src/sdk/subscribe/GetServiceMeta.ts
//
// サービスメタ(配信状態・視聴者数など)を、OneSDKHub 経由の WebSocket(meta / services / meta.clear)で受け取る。
// HTTP のポーリングは使わないので、file:// で開いたときも動く。
import { addMetaClearListener, addMetaListener, addServicesListener, startOneSDK } from '@/sdk/connection/OneSDKHub'
import { fetchServices } from '@/sdk/service/fetchServices'
import type { Service, ServiceMeta } from '@onecomme.com/onesdk/types/Service'

export class ServiceMetaWatcher {
  private metaByService = new Map<string, ServiceMeta>() // 枠ごとの最新のメタ
  private hasSnapshot = false // 枠一覧かメタを1回でも受け取ったか(まだなら「取得できていない」。callback は呼ばない)
  private callback: ((meta: ServiceMeta[]) => void) | null = null
  private unsubscribers: Array<() => void> = []
  private metaCache: ServiceMeta[] = []
  private static instance: ServiceMetaWatcher | null = null

  static getInstance(): ServiceMetaWatcher {
    if (!this.instance) this.instance = new ServiceMetaWatcher()
    return this.instance
  }

  /**
   * わんコメのサービス一覧を取得(Service.id などが必要なとき用)
   */
  async fetchServices(): Promise<Service[]> {
    return fetchServices()
  }

  /**
   * メタの受信を開始する(OneSDK に未接続なら接続する)。
   * callback には、枠ごとの最新のメタを配列で渡す(配信中のものが先頭)。
   * 枠一覧かメタを最初に受け取ったときに1回呼ぶ。「取得できていない」間は呼ばない。
   * OneSDK への接続に失敗したら { ok: false }。
   */
  async fetchMeta(callback: (meta: ServiceMeta[]) => void): Promise<{ ok: boolean }> {
    this.stop()
    this.callback = callback
    // 接続の前にリスナーを付ける(接続直後に届く分を取りこぼさない)
    this.unsubscribers = [
      addServicesListener((services) => this.handleServices(services)),
      addMetaListener((payload) => this.handleMeta(payload.service.id, payload.data)),
      addMetaClearListener((serviceId) => this.handleMetaClear(serviceId)),
    ]

    const ok = await startOneSDK()
    if (!ok) {
      this.stop()
      return { ok: false }
    }
    return { ok: true }
  }

  /**
   * メタの受信を停止
   */
  stop() {
    for (const unsubscribe of this.unsubscribers) unsubscribe()
    this.unsubscribers = []
    this.callback = null
    this.metaByService.clear()
    this.metaCache = []
    this.hasSnapshot = false
  }

  /**
   * 現在のメタ情報を取得(枠ごとの最新。配信中のものが先頭)
   */
  getCurrentMeta() {
    return this.metaCache
  }

  /** 枠一覧: 無くなった枠のメタを捨て、まだメタが無い枠は枠一覧の meta で初期化する */
  private handleServices(services: Service[]) {
    const ids = new Set(services.map((service) => String(service.id)))
    for (const id of [...this.metaByService.keys()]) {
      if (!ids.has(id)) this.metaByService.delete(id)
    }
    for (const service of services) {
      const id = String(service.id)
      if (service.meta && !this.metaByService.has(id)) this.metaByService.set(id, service.meta)
    }
    this.emit()
  }

  /** メタ: 届いた項目だけ上書きする(一部の項目だけ届いても、配信状態などを失わないため) */
  private handleMeta(serviceId: string, data: ServiceMeta) {
    const id = String(serviceId)
    this.metaByService.set(id, { ...this.metaByService.get(id), ...data })
    this.emit()
  }

  /** meta.clear: 枠のメタを消す(null は全部) */
  private handleMetaClear(serviceId: string | null) {
    if (serviceId === null) this.metaByService.clear()
    else this.metaByService.delete(String(serviceId))
    this.emit()
  }

  private emit() {
    this.hasSnapshot = true
    const all = [...this.metaByService.values()]
    // 配信中を先頭に(同順位は受け取った順のまま)
    this.metaCache = [...all.filter((meta) => meta.isLive), ...all.filter((meta) => !meta.isLive)]
    try {
      this.callback?.(this.metaCache)
    } catch (error) {
      console.error('[ServiceMetaWatcher] callback でエラー:', error)
    }
  }
}
