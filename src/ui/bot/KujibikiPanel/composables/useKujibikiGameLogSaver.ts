// src/ui/bot/KujibikiPanel/composables/useKujibikiGameLogSaver.ts
import { Ref, watch } from 'vue'
import { BotMessageType } from '@/types/generator'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { createStreamId } from '@/common/StreamId'
import { toKujibikiGameLog } from './toKujibikiGameLog'

/** GameLog の eventKey。console の GameLog でこの単位にまとまる */
export const KUJIBIKI_GAME_LOG_EVENT_KEY = 'kujibikiPanel'

/**
 * KujibikiPanel の表示メッセージを受け取るたびに、API で GameLog を1件追記する。
 * - 1配信 = 1ファイル (streamId は起動時に決める)
 * - 順序を保つため、送信は1件ずつ直列で行う
 * - サーバがない場合 (プラグイン未起動) は、表示に影響させず警告だけ出す
 */
export const useKujibikiGameLogSaver = (messages: Ref<BotMessageType[]>, streamId: string = createStreamId()) => {
  const attempted = new Set<string>() // 送信を試みた id (同じメッセージを二度送らない)
  let queue: Promise<void> = Promise.resolve()
  let warnedConnection = false

  const send = async (message: BotMessageType): Promise<void> => {
    const log = toKujibikiGameLog(message)
    if (!log) return
    try {
      await gameStateApi.appendGameLog(streamId, KUJIBIKI_GAME_LOG_EVENT_KEY, log, message.user?.profileImage)
    } catch (error) {
      if (error instanceof ConnectionError) {
        if (!warnedConnection) console.warn('[KujibikiPanel] サーバに接続できないため、ゲームログを保存できません')
        warnedConnection = true
        return
      }
      console.error('[KujibikiPanel] ゲームログの保存に失敗しました', error)
    }
  }

  watch(
    messages,
    (list) => {
      for (const message of list) {
        if (attempted.has(message.id)) continue
        attempted.add(message.id)
        queue = queue.then(() => send(message))
      }
    },
    { immediate: true, deep: false }
  )

  return { streamId }
}
