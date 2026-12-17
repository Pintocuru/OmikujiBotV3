// src/ui/bot/KujibikiPanel/composables/useKujibikiGameLogSaver.ts
import { Ref, watch } from 'vue'
import { BotMessageType } from '@/types/generator'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { KUJIBIKI_GAME_LOG_DISPLAY, toKujibikiGameLog } from './toKujibikiGameLog'

/** GameLog の eventKey。console の GameLog でこの単位にまとまる */
export const KUJIBIKI_GAME_LOG_EVENT_KEY = 'kujibikiPanel'

/**
 * KujibikiPanel の表示メッセージを受け取るたびに、API で GameLog を1件追記する。
 * - 記録先の配信 (1配信 = 1ファイル) はサーバーが決める。ここでは決めない
 * - 順序を保つため、送信は1件ずつ直列で行う
 * - サーバがない場合 (プラグイン未起動) は、表示に影響させず警告だけ出す
 */
export const useKujibikiGameLogSaver = (messages: Ref<BotMessageType[]>) => {
  const attempted = new Set<string>() // 送信を試みた id (同じメッセージを二度送らない)
  let queue: Promise<void> = Promise.resolve()
  let warnedConnection = false

  const send = async (message: BotMessageType): Promise<void> => {
    const log = toKujibikiGameLog(message)
    if (!log) return
    try {
      await gameStateApi.appendGameLog(
        KUJIBIKI_GAME_LOG_EVENT_KEY,
        log,
        message.user?.profileImage,
        KUJIBIKI_GAME_LOG_DISPLAY
      )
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
}
