// src/sdk/service/fetchServices.ts
import { api } from '@/sdk/client'
import { addServicesListener } from '@/sdk/connection/OneSDKHub'
import type { Service } from '@onecomme.com/onesdk/types/Service'

let cache: { at: number; data: Service[] } | null = null
let inflight: Promise<Service[]> | null = null

// OneSDK(WebSocket)で届いた最新の枠一覧。これが使えるあいだは HTTP で取りに行かない(file:// でも動く)
let pushed: Service[] | null = null
// 枠を作成・削除した直後など、push の値が古い可能性があるとき(次の push が届くか、HTTP の結果を得るまで)
let pushedStale = false
let unsubscribe: (() => void) | null = null

function ensureSubscribed(): void {
  if (unsubscribe) return
  // 登録した時点で、受け取り済みの最新値があればすぐ届く
  unsubscribe = addServicesListener((services) => {
    pushed = services
    pushedStale = false
  })
}

/**
 * わんコメの枠一覧を取得する。
 * - OneSDK で受け取った最新の枠一覧があれば、それを返す(maxAgeMs は見ない。push は常に最新のため)
 * - なければ HTTP(/services)で取得する。取得中に呼ばれたら、同じリクエストの結果を共有する。
 *   maxAgeMs 未満の結果があれば、それを返す(0 なら常に取得)
 * - invalidateServicesCache の後は、HTTP で取り直す。HTTP が使えなければ(file:// など)、受け取り済みの一覧を返す
 * どちらも得られなければ例外を投げる
 */
export function fetchServices(maxAgeMs = 0): Promise<Service[]> {
  ensureSubscribed()
  if (pushed && !pushedStale) return Promise.resolve(pushed)
  if (cache && Date.now() - cache.at < maxAgeMs) return Promise.resolve(cache.data)
  if (inflight) return inflight

  const request = api
    .get<Service[]>('/services')
    .then((response) => {
      const data = response.data ?? []
      cache = { at: Date.now(), data }
      pushedStale = false
      return data
    })
    .catch((error) => {
      if (!pushed) throw error
      // HTTP が使えない。受け取り済みの一覧で続ける(失敗のたびに HTTP を試さないよう、次の push までは古い扱いをやめる)
      pushedStale = false
      return pushed
    })
    .finally(() => {
      if (inflight === request) inflight = null
    })
  inflight = request
  return request
}

/** 枠を作成・削除したときなど、次の取得で最新を取りたいときに呼ぶ */
export function invalidateServicesCache(): void {
  cache = null
  pushedStale = true
}


if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    unsubscribe?.()
    unsubscribe = null
  })
}
