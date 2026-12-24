// src/sdk/connection/OneSDKHub.ts
//
// OneSDK への接続をアプリ全体で1つにまとめる。
// - OneSDK.setup / connect は1回だけ。コメントとリアクションの権限は最初から両方とも要求する
//   (別々に setup すると、あとから呼んだ側の設定で権限が上書きされる可能性があるため)
// - 購読(subscribe)もここで1回ずつ行い、GetComments / GetReactions はリスナーとして参加する
// - 接続直後に届く履歴コメントは、コメントのリスナーが付くまで預かる(呼び出し順に依存しない)
// - meta / services も同じ接続で購読する(file:// でも使えるよう、HTTP のポーリングに頼らない)
// - 接続の成否は OneSDK.connect() 自体で決める(HTTP の Ping は接続可否の判定に使わない)
import OneSDK from '@onecomme.com/onesdk'
import type { PublishActions } from '@onecomme.com/onesdk/types/ApiActions'
import type { OrderItem } from '@onecomme.com/onesdk/types/Order'
import type { RequestItem, SetListAPIResponse } from '@onecomme.com/onesdk/types/Setlist'
import type { Comment } from '@onecomme.com/onesdk/types/Comment'
import type { OneSDKConfig } from '@onecomme.com/onesdk/types/SDK'
import type { Service } from '@onecomme.com/onesdk/types/Service'

export type ReactionsPayload = PublishActions['reactions']
type CommentListener = (comments: Comment[]) => void
type ReactionListener = (payload: ReactionsPayload) => void
export type MetaPayload = PublishActions['meta']
type MetaListener = (payload: MetaPayload) => void
type ServicesListener = (services: Service[]) => void
/** meta.clear: 枠の ID(その枠のメタを消す)。null は meta.clear.all(すべて消す) */
type MetaClearListener = (serviceId: string | null) => void
export type SurveyPayload = {
  platform: 'youtube' | 'niconico'
  timing: 'start' | 'update' | 'finish'
  data: unknown
}
type SurveyListener = (payload: SurveyPayload) => void

export type PlatformEventPayload = {
  event?: { kind?: string; phase?: string }
  message?: string
  user?: { name?: string }
}
type WaitingListListener = (items: OrderItem[]) => void
export type SetListUpdate = { type: 'request'; items: RequestItem[] } | { type: 'setList'; setList: SetListAPIResponse }
type SetListListener = (update: SetListUpdate) => void
const surveyActions = [
  { action: 'yt.survey.start', platform: 'youtube', timing: 'start' },
  { action: 'yt.survey.update', platform: 'youtube', timing: 'update' },
  { action: 'yt.survey.finish', platform: 'youtube', timing: 'finish' },
  { action: 'ni.survey.start', platform: 'niconico', timing: 'start' },
  { action: 'ni.survey.finish', platform: 'niconico', timing: 'finish' },
] as const

// 接続直後に履歴として受け取るコメント数の上限
const COMMENT_LIMIT_INITIAL = 500
// meta のリスナーが付く前に届いた分を預かる上限
const META_PENDING_LIMIT = 100
// アンケートのリスナーが付く前に届いた分を預かる上限
const SURVEY_PENDING_LIMIT = 20
// 履歴を受け取ったあとの通常の保持数
export const COMMENT_LIMIT_NORMAL = 100

const commentListeners = new Set<CommentListener>()
const reactionListeners = new Set<ReactionListener>()
const metaListeners = new Set<MetaListener>()
const servicesListeners = new Set<ServicesListener>()
const metaClearListeners = new Set<MetaClearListener>()
const surveyListeners = new Set<SurveyListener>()
let pendingSurveys: SurveyPayload[] = [] // リスナーが付く前に届いた分(接続時に開催中のアンケートなど)
const platformEventListeners = new Set<(payload: PlatformEventPayload) => void>()
const waitingListListeners = new Set<WaitingListListener>()
let latestWaitingList: OrderItem[] | null = null // 後から付くリスナーにも、基準として渡す
const setListListeners = new Set<SetListListener>()
const latestSetList = new Map<SetListUpdate['type'], SetListUpdate>() // 後から付くリスナーにも、基準として渡す

let startPromise: Promise<boolean> | null = null
let subscriberIds: number[] = []
let historyReceived = false // 最初のコメント受信(履歴。空でも1回と数える)を済ませたか
let pendingComments: Comment[] | null = null // 現在の接続で受け取った履歴
const deliveredCommentListeners = new Set<CommentListener>()
let pendingMeta: MetaPayload[] | null = null // meta のリスナーが付く前に届いた分
const deliveredMetaListeners = new Set<MetaListener>()
let latestServices: Service[] | null = null // 最新の枠一覧(connected / services で更新。後から付くリスナーにも渡す)

function buildConfig(commentLimit: number): Partial<OneSDKConfig> {
  return {
    permissions: OneSDK.usePermission([
      OneSDK.PERM.COMMENT,
      OneSDK.PERM.REACTION,
      OneSDK.PERM.META,
      OneSDK.PERM.SERVICE,
      OneSDK.PERM.YT_SURVEY,
      OneSDK.PERM.NI_SURVEY,
      OneSDK.PERM.SETLIST,
      OneSDK.PERM.ORDER,
      OneSDK.PERM.EVENT,
    ]),
    mode: 'all',
    commentLimit,
  }
}

/** リスナーを1つずつ呼ぶ。1つが例外を投げても、ほかのリスナーと OneSDK 本体には影響させない */
function notify<T>(listeners: Iterable<(value: T) => void>, value: T): void {
  for (const listener of [...listeners]) {
    try {
      listener(value)
    } catch (error) {
      console.error('[OneSDKHub] リスナーでエラー:', error)
    }
  }
}

function handleComments(comments: Comment[]): void {
  if (!historyReceived) {
    historyReceived = true
    pendingComments = comments.slice(-COMMENT_LIMIT_INITIAL)
    // 初回履歴は接続ごとに一度だけ各リスナーへ配布する。
    deliverPendingComments()
    return
  }
  notify(commentListeners, comments)
}

function deliverPendingComments(): void {
  if (!pendingComments) return
  for (const listener of [...commentListeners]) {
    if (deliveredCommentListeners.has(listener)) continue
    deliveredCommentListeners.add(listener)
    notify([listener], pendingComments)
  }
}

function handleMeta(payload: MetaPayload): void {
  if (metaListeners.size === 0) {
    pendingMeta = [...(pendingMeta ?? []), payload].slice(-META_PENDING_LIMIT)
    return
  }
  notify(metaListeners, payload)
}

function handleMetaClear(serviceId: string | null): void {
  notify(metaClearListeners, serviceId)
}

function handleServices(services: Service[]): void {
  latestServices = services
  notify(servicesListeners, services)
}

function handleSurvey(payload: SurveyPayload): void {
  if (surveyListeners.size === 0) {
    pendingSurveys = [...pendingSurveys, payload].slice(-SURVEY_PENDING_LIMIT)
    return
  }
  notify(surveyListeners, payload)
}

function handleSetList(update: SetListUpdate): void {
  latestSetList.set(update.type, update)
  notify(setListListeners, update)
}

async function connect(): Promise<boolean> {
  try {
    await OneSDK.setup(buildConfig(COMMENT_LIMIT_INITIAL))

    // 履歴は接続直後に届くので、購読 → 接続 の順にする
    subscriberIds = [
      OneSDK.subscribe({ action: 'comments', callback: handleComments }),
      OneSDK.subscribe({
        action: 'reactions',
        callback: (payload: ReactionsPayload) => notify(reactionListeners, payload),
      }),
      OneSDK.subscribe({ action: 'meta', callback: handleMeta }),
      OneSDK.subscribe({ action: 'meta.clear', callback: (id: string) => handleMetaClear(id) }),
      OneSDK.subscribe({ action: 'meta.clear.all', callback: () => handleMetaClear(null) }),
      OneSDK.subscribe({ action: 'services', callback: handleServices }),
      ...surveyActions.map(({ action, platform, timing }) =>
        OneSDK.subscribe({ action, callback: (data: unknown) => handleSurvey({ platform, timing, data }) })
      ),
      OneSDK.subscribe({
        action: 'events',
        callback: (payload: PlatformEventPayload) => notify(platformEventListeners, payload),
      }),
      OneSDK.subscribe({
        action: 'waitingList',
        callback: (items: OrderItem[]) => {
          latestWaitingList = items
          notify(waitingListListeners, items)
        },
      }),
      OneSDK.subscribe({
        action: 'setList',
        callback: (setList: SetListAPIResponse) => handleSetList({ type: 'setList', setList }),
      }),
      OneSDK.subscribe({
        action: 'setList.request',
        callback: (items: RequestItem[]) => handleSetList({ type: 'request', items }),
      }),
      // 接続直後の services を初期値として受け取る(services の購読だけでは初期状態が届かない場合に備える)
      OneSDK.subscribe({
        action: 'connected',
        callback: (payload: { services?: Service[] }) => {
          // OneSDK 自身の再接続も新しい履歴サイクルとして扱う。
          historyReceived = false
          pendingComments = null
          deliveredCommentListeners.clear()
          pendingMeta = null
          deliveredMetaListeners.clear()
          if (payload?.services) handleServices(payload.services)
        },
      }),
    ]
    await OneSDK.connect()
    return true
  } catch (error) {
    console.error('OneSDK 初期化エラー:', error)
    release()
    return false
  }
}

/** 購読を解除し、接続まわりの状態を初期化する(リスナーの登録は残す) */
function release(): void {
  for (const id of subscriberIds) OneSDK.unsubscribe(id)
  subscriberIds = []
  startPromise = null
  historyReceived = false
  pendingComments = null
  deliveredCommentListeners.clear()
  pendingMeta = null
  deliveredMetaListeners.clear()
  latestServices = null
  latestSetList.clear()
  latestWaitingList = null
  pendingSurveys = []
}

/** OneSDK に接続する(接続済み・接続中なら、その結果を共有する。失敗したら次回やり直せる) */
export function startOneSDK(): Promise<boolean> {
  if (!startPromise) {
    startPromise = connect().then((ok) => {
      if (!ok) startPromise = null
      return ok
    })
  }
  return startPromise
}

/** 接続を張り直す(履歴を取り直したいとき用)。登録済みのリスナーはそのまま使われる */
export function restartOneSDK(): Promise<boolean> {
  release()
  return startOneSDK()
}

/** 履歴がすでにリスナーへ渡し終わっていて、新しいリスナーには届かない状態か */
export function isHistoryConsumed(): boolean {
  return historyReceived && [...commentListeners].every((listener) => deliveredCommentListeners.has(listener))
}

/** コメントのリスナーを追加する。預かっている履歴があれば、すぐに渡す。戻り値は解除関数 */
export function addCommentListener(listener: CommentListener): () => void {
  commentListeners.add(listener)
  deliverPendingComments()
  return () => {
    commentListeners.delete(listener)
  }
}

/** リアクションのリスナーを追加する。戻り値は解除関数 */
export function addReactionListener(listener: ReactionListener): () => void {
  reactionListeners.add(listener)
  return () => {
    reactionListeners.delete(listener)
  }
}

/** meta のリスナーを追加する。預かっている分があれば、すぐに渡す。戻り値は解除関数 */
export function addMetaListener(listener: MetaListener): () => void {
  metaListeners.add(listener)
  if (pendingMeta && !deliveredMetaListeners.has(listener)) {
    deliveredMetaListeners.add(listener)
    for (const payload of pendingMeta) notify([listener], payload)
  }
  return () => {
    metaListeners.delete(listener)
  }
}

/** アンケートのリスナーを追加する。預かっている分があれば、すぐに渡す。戻り値は解除関数 */
export function addSurveyListener(listener: SurveyListener): () => void {
  surveyListeners.add(listener)
  const pending = pendingSurveys
  pendingSurveys = []
  for (const payload of pending) notify([listener], payload)
  return () => {
    surveyListeners.delete(listener)
  }
}

/** プラットフォームイベントのリスナーを追加する。戻り値は解除関数 */
export function addPlatformEventListener(listener: (payload: PlatformEventPayload) => void): () => void {
  platformEventListeners.add(listener)
  return () => {
    platformEventListeners.delete(listener)
  }
}

/** 参加待ちリストのリスナーを追加する。受信済みなら最新のリストをすぐに渡す。戻り値は解除関数 */
export function addWaitingListListener(listener: WaitingListListener): () => void {
  waitingListListeners.add(listener)
  if (latestWaitingList) notify([listener], latestWaitingList)
  return () => {
    waitingListListeners.delete(listener)
  }
}

/** セットリストのリスナーを追加する。受信済みなら最新の内容をすぐに渡す。戻り値は解除関数 */
export function addSetListListener(listener: SetListListener): () => void {
  setListListeners.add(listener)
  for (const update of latestSetList.values()) notify([listener], update)
  return () => {
    setListListeners.delete(listener)
  }
}

/** meta.clear のリスナーを追加する。戻り値は解除関数 */
export function addMetaClearListener(listener: MetaClearListener): () => void {
  metaClearListeners.add(listener)
  return () => {
    metaClearListeners.delete(listener)
  }
}

/** services のリスナーを追加する。最新の枠一覧があれば、すぐに渡す。戻り値は解除関数 */
export function addServicesListener(listener: ServicesListener): () => void {
  servicesListeners.add(listener)
  if (latestServices) notify([listener], latestServices)
  return () => {
    servicesListeners.delete(listener)
  }
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    release()
    commentListeners.clear()
    deliveredCommentListeners.clear()
    deliveredMetaListeners.clear()
    reactionListeners.clear()
    metaListeners.clear()
    servicesListeners.clear()
    metaClearListeners.clear()
    surveyListeners.clear()
  })
}
