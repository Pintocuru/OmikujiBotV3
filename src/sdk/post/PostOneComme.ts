// src/sdk/post/PostOneComme.ts
import { api } from '@/sdk/client'
import { HttpUnavailableError, isHttpUnavailable, reportHttpUnavailable } from '@/sdk/http/httpAvailability'
import { SendCommentType, SendTestCommentSchema, SendTestCommentType } from '@/types/subscribe'

export type CancellablePost = Promise<void> & { cancel: () => void }

/**
 * わんコメにコメントを投稿
 */
export function postComment(request: SendCommentType, delaySeconds: number = 0): CancellablePost {
  return delayPost('/comments', request, delaySeconds, 'わんコメへのコメント投稿に失敗しました')
}

/**
 * WordPartyのIDを指定してリアクションを投稿
 */
export function postWordPartyId(id: string, delaySeconds: number = 0): CancellablePost {
  return delayPost(`/wordparty/${id}`, undefined, delaySeconds, 'WordPartyリアクションの投稿に失敗しました')
}

/**
 * 音声合成（Speech）にテキストを投稿
 */
export function postSpeech(content: string, delaySeconds: number = 0): CancellablePost {
  return delayPost('/speech', { text: content }, delaySeconds, 'スピーチの投稿に失敗しました')
}

// throttle 用のタイムスタンプ（モジュールスコープで管理）
let lastPostedAt = 0
const THROTTLE_MS = 3000

/**
 * コメントテスター機能を使用してテストコメントを投稿
 * 通知用なので、投稿に失敗しても reject しない(わんコメ停止中のエラー通知が、さらにエラーにならないように)
 */
export async function postSystemMessage(
  comment: string,
  options: {
    username: string
    delaySeconds?: number
    speech?: boolean
    throttle?: boolean // true の場合、3秒に1回だけ投稿
  }
): Promise<void> {
  const { username, delaySeconds = 0, speech = true, throttle = false } = options

  // HTTP が使えない環境では投稿できない(読み上げも同じ)。黙って捨てず、使えないことを1回だけ伝える
  if (isHttpUnavailable()) {
    reportHttpUnavailable('わんコメへのシステムメッセージ投稿・読み上げ')
    return
  }

  if (throttle) {
    const now = Date.now()
    if (now - lastPostedAt < THROTTLE_MS) return
    lastPostedAt = now
  }

  try {
    const request: SendTestCommentType = SendTestCommentSchema.parse({
      username,
      comment,
      speech,
    })

    await delayPost('/comments/test', request, delaySeconds, 'テストコメントの投稿に失敗しました')
  } catch (error) {
    // 投稿の失敗は delayPost 側でログ済み。ここでは握りつぶす
    console.warn('[postSystemMessage] 投稿できませんでした:', error)
  }
}

/**
 * 遅延付き POST
 */
function delayPost(endpoint: string, data: unknown, delaySeconds: number, errorMessage: string): CancellablePost {
  // HTTP が使えない環境では、待たずに失敗させる(呼び出し側が HttpUnavailableError で見分けられる。ログも出さない)
  if (isHttpUnavailable()) {
    const promise = Promise.reject<void>(new HttpUnavailableError()) as CancellablePost
    promise.cancel = () => undefined
    return promise
  }

  let timer: ReturnType<typeof setTimeout>
  let settled = false
  let resolvePromise!: () => void
  let rejectPromise!: (reason: unknown) => void
  const promise = new Promise<void>((resolve, reject) => {
    resolvePromise = resolve
    rejectPromise = reject
    timer = setTimeout(async () => {
      try {
        await api.post(endpoint, data)
        settled = true
        resolve()
      } catch (error) {
        settled = true
        console.error(errorMessage, error)
        reject(error)
      }
    }, Math.max(0, delaySeconds) * 1000)
  }) as CancellablePost

  promise.cancel = () => {
    if (settled) return
    settled = true
    clearTimeout(timer)
    // 取消しは正常終了として扱い、待機中の呼び出し元を解放する。
    resolvePromise()
  }
  return promise
}
