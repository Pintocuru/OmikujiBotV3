// src/ui/common/useBotDisplay.ts
import { ref, computed, Ref } from 'vue'
import type { BotMessageBubbleType, BotMessageType } from '@/types/generator'
import type { WithDisplay } from '@/types/ui'

// 表示管理中のメッセージ(display を必ず持つ)
export type DisplayedBotMessage = WithDisplay<BotMessageBubbleType>
// bubble を使わない slots 表示 UI 用
export type DisplayedSlotMessage = WithDisplay<BotMessageType>

// メッセージに表示状態を付与する(常時表示など、useBotDisplay を経由しない場合にも使用)
export const withDisplay = <T extends BotMessageType>(message: T): WithDisplay<T> => ({
  ...message,
  display: { visible: true, hideTimeout: undefined },
})

const DISPLAY_CONFIG = {
  INTERVAL: 250,
  BASE_LIFE_TIME: 10000,
  THRESHOLD: 30,
  EXTRA_TIME_PER_CHAR: 100,
  LEAVE_ANIMATION_DELAY: 200,
  MAX_MESSAGE_LENGTH: 100,
  MAX_DISPLAYED: 50, // 保持するコメントの上限(超えた古い分は破棄する)
} as const

export const useBotDisplay = <T extends BotMessageType>(botMessages: Ref<T[]>) => {
  const displayedComments = ref([]) as Ref<WithDisplay<T>[]>
  const animationFrameId = ref<number>()

  const comments = computed(() =>
    botMessages.value.filter((m) => !!m.bubble?.message || (m.slots && Object.keys(m.slots).length > 0))
  )

  const removeComment = (messageId: string) => {
    const index = displayedComments.value.findIndex((item) => item.id === messageId)
    if (index === -1) return
    const comment = displayedComments.value[index]
    if (comment.display.hideTimeout) {
      clearTimeout(comment.display.hideTimeout)
    }
    displayedComments.value.splice(index, 1)
  }

  // visible を false にして Leave アニメーションを開始する（CommentBubble 用途）
  const hideComment = (messageId: string) => {
    const comment = displayedComments.value.find((item) => item.id === messageId)
    if (comment) {
      comment.display.visible = false
    }
  }

  const useEnhancedDisplayControl = () => {
    let lastTime = 0
    const processedMessages = new Map<string, string>()

    const processNewComments = (now: number) => {
      if (now - lastTime <= DISPLAY_CONFIG.INTERVAL) return

      const newComments = comments.value.filter((comment) => {
        const key = buildMessageKey(comment)
        return processedMessages.get(comment.id) !== key
      })
      if (newComments.length === 0) return

      lastTime = now

      newComments.forEach((nextComment) => {
        // --- 表示時間の解決 ---
        let totalLifeTime: number | null
        const sec = nextComment.displaySeconds ?? nextComment.bubble?.displaySeconds
        if (sec === null) {
          totalLifeTime = null // null → 無限表示
        } else if (sec !== undefined) {
          totalLifeTime = sec * 1000 // 数値指定
        } else {
          // undefined → 文字数から自動計算
          const rawLength = nextComment.bubble?.message?.length ?? 0
          const commentLength = Math.min(rawLength, DISPLAY_CONFIG.MAX_MESSAGE_LENGTH)
          const extraTime = Math.max(commentLength - DISPLAY_CONFIG.THRESHOLD, 0) * DISPLAY_CONFIG.EXTRA_TIME_PER_CHAR
          totalLifeTime = DISPLAY_CONFIG.BASE_LIFE_TIME + extraTime
        }

        const displayMessage = withDisplay(nextComment)

        if (totalLifeTime !== null) {
          const targetId = displayMessage.id
          displayMessage.display.hideTimeout = setTimeout(() => {
            // visible を false にする（MotionWrapper がある場合は after-leave を待つ）
            const target = displayedComments.value.find((m) => m.id === targetId)
            if (target) {
              target.display.visible = false
            }

            setTimeout(() => {
              removeComment(targetId)
            }, DISPLAY_CONFIG.LEAVE_ANIMATION_DELAY)
          }, totalLifeTime - DISPLAY_CONFIG.LEAVE_ANIMATION_DELAY) as unknown as number
        }

        displayedComments.value.unshift(displayMessage)
        processedMessages.set(nextComment.id, buildMessageKey(nextComment))
      })

      // 上限を超えた古いコメントは、タイマーを止めて破棄する(新しい順なので末尾が古い)
      displayedComments.value.splice(DISPLAY_CONFIG.MAX_DISPLAYED).forEach((comment) => {
        if (comment.display.hideTimeout) clearTimeout(comment.display.hideTimeout)
      })
    }

    const update = () => {
      const now = Date.now()
      processNewComments(now)
      animationFrameId.value = requestAnimationFrame(update)
    }

    const start = () => {
      processedMessages.clear()
      displayedComments.value.forEach((comment) => {
        if (comment.display.hideTimeout) clearTimeout(comment.display.hideTimeout)
      })
      displayedComments.value = []
      update()
    }

    const stop = () => {
      if (animationFrameId.value) cancelAnimationFrame(animationFrameId.value)
      displayedComments.value.forEach((comment) => {
        if (comment.display.hideTimeout) clearTimeout(comment.display.hideTimeout)
      })
      processedMessages.clear()
      displayedComments.value = []
    }

    return { start, stop }
  }

  const displayControl = useEnhancedDisplayControl()

  return {
    displayedComments,
    removeComment,
    hideComment,
    start: displayControl.start,
    stop: displayControl.stop,
  }
}

const buildMessageKey = (msg: BotMessageType): string =>
  [
    msg.bubble?.message ?? '',
    msg.displaySeconds ?? msg.bubble?.displaySeconds ?? 'auto',
    JSON.stringify(msg.slots ?? {}),
  ].join('|')
