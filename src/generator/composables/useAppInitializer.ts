// src/generator/composables/useAppInitializer.ts
import { EventCommentProcessor } from '@/generator/scripts/EventProcess/CommentProcessor'
import { useAppStore } from '@/generator/stores/useAppStore'
import { generatorApi } from '@/manager/services/generatorApi'
import { postSystemMessage } from '@/sdk/post/PostOneComme'
import { PingOneSDK } from '@/sdk/connection/PingOneSDK'
import { retryUntilSuccess } from '@/sdk/connection/retryUntilSuccess'
import { isDev } from '@/common/AppEnv'
import { isHttpUnavailable } from '@/sdk/http/httpAvailability'
import { POST_SETTINGS } from '@/sdk/PostSettings'
import { GetOmikenComments, unsubscribeOmikenComments } from '@/sdk/subscribe/OmikenComment/GetOmikenComments'
import { OmikenCommentType } from '@/types/OmikenComment'
import { startUserStatsPolling } from '@/generator/stores/UserStats/startUserStatsPolling'
import { formatParseIssuesSummary } from '@/types/core/ParseIssues'
import { describeError, showErrorNotice, showHttpUnavailableNotice } from '../scripts/Notice/showNotice'
import { setHttpUnavailableReporter } from '@/sdk/http/httpAvailability'
import { COMMENT_RESPONSE_WINDOW_MS } from '@/generator/GeneratorConstants'
import { createOmikenHistory } from '@/common/OmikenHistory'

export function useAppInitializer() {
  const appStore = useAppStore()
  // 受け取り済みコメントの履歴 (store ではなく、受信処理がここで持つ)
  const { addOmikens, clearOmikens } = createOmikenHistory()
  const commentProcessor = new EventCommentProcessor()
  let stopPolling: (() => void) | null = null
  let cancelReceiveRetry: (() => void) | null = null

  // コメントの受信処理
  const handleOmikens = (omikens: OmikenCommentType[], isReset: boolean, isFirstLoad: boolean) => {
    try {
      // リセット検出
      if (isReset) {
        resetAppState(clearOmikens)
        return
      }
      // 全コメント表示用に、履歴も含めて直近分を保持する(ここではフィルターしない)
      appStore.recentComments.add(omikens)
      // 新規コメントを記録
      const filterOmikens = filterNewOmikens(omikens)
      const newOmikens = addOmikens(filterOmikens)

      // 新規コメントからユーザーデータを記録 (遅れて届いたコメントも、ギフトなどを取りこぼさないよう全件)
      recordStats(newOmikens)
      if (isFirstLoad) return

      // コメントイベント: 投稿から一定時間以内のものだけに返信する
      const recentOmikens = newOmikens.filter((o) => Date.now() - o.timestamp < COMMENT_RESPONSE_WINDOW_MS)
      commentProcessor.respondToComments(recentOmikens).catch((error) => {
        console.error('[useAppInitializer] コメントイベント処理エラー:', error)
        showErrorNotice(`コメント処理エラー: ${describeError(error)}`)
      })
    } catch (error) {
      console.error('[useAppInitializer] コメント処理エラー:', error)
      showErrorNotice(`コメント処理エラー: ${describeError(error)}`)
    }
  }

  // HTTP が使えるかを調べる(表示には影響しない。結果は appStore.httpStatus に入り、インジケーターに出る)
  const checkHttp = async () => {
    if (isHttpUnavailable()) return // HTTP に届かない環境では試さない(initialize の最初で 'unavailable' にしている)
    appStore.setHttpStatus((await PingOneSDK()) ? 'available' : 'unavailable')
  }

  // 受信に接続する。表示とは独立で、失敗しても画面は止めない
  const connectReceiving = async (isRetry = false): Promise<boolean> => {
    // 再試行のあいだは「接続中」に戻さない(バッジがちらつくため)
    if (!isRetry) appStore.setReceiveStatus('connecting')
    const ok = await GetOmikenComments(handleOmikens)
    appStore.setReceiveStatus(ok ? 'connected' : 'disconnected')
    if (ok) void checkHttp() // わんコメが起動したので、HTTP も確認し直す
    return ok
  }

  // 最初の接続に失敗したら、つながるまで裏で再試行する。
  // 役割: ここは「最初の接続に失敗したまま」を救う。一度つながったあとの切断・再接続は OneSDK が行う
  const startReceiving = async () => {
    void checkHttp()
    const ok = await connectReceiving()
    if (!ok) cancelReceiveRetry = retryUntilSuccess(() => connectReceiving(true))
  }

  const initialize = async () => {
    const { setStatus, setError, setHttpStatus, setReceiveStatus } = appStore
    setStatus('initializing')
    // HTTP を使う機能が「使えない」ことを、右下の通知で(機能ごとに1回だけ)伝える
    setHttpUnavailableReporter(showHttpUnavailableNotice)
    if (isHttpUnavailable()) setHttpStatus('unavailable')

    try {
      // 1. データ読み込み (受信とは独立。file:// ではプラグインに届かないので、omikujiData.js のデータで進める)
      if (isDev) {
        // 開発版では server/data/omikujiData.js を正とし、Generator 用 JSON で上書きしない
        console.info('[Generator] 開発版のため omikujiData.js を使用します')
      } else if (isHttpUnavailable()) {
        console.info('[HTTP] プラグインとの同期は、この環境(file://)では行いません')
      } else {
        await syncWithServer()
      }
      // omikujiData.js もサーバーもデータなし: 画面(App.vue)に表示し、わんコメにも伝える
      if (!appStore.hasData) {
        postToOneComme('おみくじデータを読み込めませんでした(omikujiData.js もサーバーのデータもありません)', {
          username: 'error',
          speech: false,
          throttle: true,
        })
      }
      // 不正な要素を除外して読み込んだ場合: 動作は続け、わんコメに1回だけ知らせる (詳細はコンソール)
      if (appStore.dataIssues.length > 0) {
        postToOneComme(
          `おみくじデータの不正な要素を除外して読み込みました: ${formatParseIssuesSummary(appStore.dataIssues)}`,
          { username: 'warn', speech: false, throttle: true }
        )
      }

      // 2. 表示 ready (受信の成否を待たない)
      setStatus('ready')

      // LiveConsole で操作した score / team / order などを取り込む (サーバーがなければ何もしない)
      stopPolling?.()
      stopPolling = startUserStatsPolling(appStore.userStatsSync, undefined, { syncRoster: isDev })

      // 3. 受信は独立に接続 (待たない。失敗しても表示は止めず、致命的なエラーにもしない)
      startReceiving().catch((error) => {
        console.error('[useAppInitializer] 受信の接続でエラー:', error)
        setReceiveStatus('disconnected')
      })
    } catch (error) {
      // ここに来るのは、画面を出せない致命的な失敗だけ (受信・HTTP の失敗は、それぞれの層で扱う)
      console.error('❌ 初期化エラー:', error)
      setError(error instanceof Error ? error.message : String(error))
      showErrorNotice(`初期化エラー: ${describeError(error)}`)
      postToOneComme(`❌ 初期化エラー: ${error}`, { username: 'error' })
    }
  }

  // アンマウント時にポーリングと再試行を止める
  const dispose = () => {
    stopPolling?.()
    stopPolling = null
    cancelReceiveRetry?.()
    cancelReceiveRetry = null
    unsubscribeOmikenComments()
    setHttpUnavailableReporter(null)
  }

  return { initialize, dispose }
}

/**
 * わんコメへのシステムメッセージ投稿。HTTP が使えない環境(file:// など)では、通知自体が失敗するので投稿しない。
 * (投稿に失敗しても例外にはならない)
 */
function postToOneComme(...args: Parameters<typeof postSystemMessage>): void {
  if (useAppStore().httpStatus === 'unavailable') return
  void postSystemMessage(...args)
}

// リセット検出
function resetAppState(clearOmikens: () => void) {
  const appStore = useAppStore()
  clearOmikens()
  appStore.resetStreamData()
}

// コメントをフィルター
function filterNewOmikens(omikens: OmikenCommentType[]): OmikenCommentType[] {
  const appStore = useAppStore()
  const currentMeta = appStore.serviceMetaStore.getCurrent()
  return omikens.filter((omiken) => {
    if (ignoreOmikujiBot(omiken.userId)) return false
    if (ignoreExternalOnLive(omiken.meta.isExternal, currentMeta?.isLive)) return false
    return true
  })
}

// 新規コメントからユーザーデータを記録
function recordStats(omikens: OmikenCommentType[]) {
  const appStore = useAppStore()
  for (const omiken of omikens) {
    // 1 件の失敗で、残りのコメントの記録を止めない
    try {
      appStore.streamStats.record(omiken)
      appStore.userStats.recordComment(omiken)
    } catch (error) {
      console.error('[useAppInitializer] 統計の記録エラー:', error)
    }
  }
}

// エディタープラグインからデータを読み込む
async function syncWithServer() {
  const appStore = useAppStore()
  try {
    const serverData = await generatorApi.loadGeneratorConfig()
    if (!serverData) return // プラグインなし = null → ここで静かに終了

    appStore.loadData(serverData)
    console.info(`プラグイン から ${appStore.data.meta.name} のデータを読み込みました`)
  } catch (err) {
    // ここに来る時点で「本当に予期せぬエラー」のみ
    const msg = `プラグインからデータ読み込みに失敗しました: ${err}`
    console.error(msg)
    if (!appStore.hasData) appStore.dataErrorDetail = String(err)
    postToOneComme(msg, { username: 'error', speech: false, throttle: true })
  }
}

// OmikujiBotのコメントなら必ず弾く
const ignoreOmikujiBot = (userId: string): boolean => {
  return userId === POST_SETTINGS.botUserId
}

// 配信中は外部コメントをシャットアウトする
const ignoreExternalOnLive = (isExternalComment: boolean, isLive?: boolean): boolean => {
  if (isLive === undefined) return false // undefinedなら配信中ではないと思う
  return isExternalComment && isLive
}
