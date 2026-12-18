// src/generator/stores/useBotMessageActions.ts
import { shallowRef } from 'vue'
import { type BotMessageType } from '@/types/generator'

export const useBotMessageActions = () => {
  /**
   * 状態
   */
  // 配列は常に新しいものへ差し替えるので shallowRef (origin のコメントまで deep reactive にしない)
  const botMessages = shallowRef<BotMessageType[]>([])

  // 表示待ち (delaySeconds が過ぎるのを待っている) のタイマー
  const pendingTimers = new Set<ReturnType<typeof setTimeout>>()

  /**
   * delaySeconds に合わせてメッセージを botMessages に入れる関数
   */
  const scheduleBotMessages = (processedMessages: BotMessageType[]) => {
    if (!processedMessages.length) return
    for (const m of processedMessages) {
      const timer = setTimeout(() => {
        pendingTimers.delete(timer)
        if (!botMessages.value.some((c) => c.id === m.id)) {
          botMessages.value = [...botMessages.value, m]
        }
      }, m.delaySeconds * 1000)
      pendingTimers.add(timer)
    }
  }

  /**
   * BotMessage に関する関数
   */
  const addBotMessage = (message: BotMessageType) => (botMessages.value = [...botMessages.value, message])
  const clearMessages = () => {
    // 表示待ちのメッセージも取り消す (消したあとに、遅れて現れないようにする)
    for (const timer of pendingTimers) clearTimeout(timer)
    pendingTimers.clear()
    botMessages.value = []
  }

  return {
    // 状態
    botMessages,

    // アクション
    scheduleBotMessages,
    addBotMessage,
    clearMessages,
  }
}
