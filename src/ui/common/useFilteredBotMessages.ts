// src/ui/common/useFilteredBotMessages.ts
import { computed } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '@/generator/stores/useAppStore'
import { type BotMessageTextType, type BotMessageType } from '@/types/generator'
import type { UiKind } from '@/types/OmikujiData'
import { replaceUserIconMarkup } from '@/common/UserIconMarkup/userIconMarkup'

type Options = {
  displaySeconds?: number | null // 表示秒数（0 は無期限）
  userIconSize?: number // ユーザーアイコンの大きさ
  allowEmptyMessage?: boolean // 空メッセージを許可するか
}

const EMPTY_MESSAGE_FALLBACK = '(メッセージが入力されていません)'

export function useFilteredBotMessages(kind: UiKind, options: Options = {}) {
  const appStore = useAppStore()
  const { botMessages, data } = storeToRefs(appStore)

  const isKindEnabled = computed(() => !!data.value.ui.settings[kind])

  const { displaySeconds, userIconSize = 6, allowEmptyMessage: allowEmpty = false } = options

  const textOf = (msg: BotMessageType) => String(msg.slots?.message ?? '')

  const buildMessage = (bot: BotMessageType): BotMessageTextType => {
    const raw = textOf(bot)
    const normalized = allowEmpty && !raw.trim() ? EMPTY_MESSAGE_FALLBACK : raw

    const getProfileImage = (userId: string) => appStore.userStats.get(userId)?.profileImage
    const resolve = (text: string) => resolveIconPlaceholders(text, getProfileImage, userIconSize)
    const slots = Object.fromEntries(
      Object.entries(bot.slots ?? {}).map(([key, value]) => [key, typeof value === 'string' ? resolve(value) : value])
    )

    return {
      ...bot,
      slots: { ...slots, message: resolve(normalized) },
      displaySeconds: displaySeconds != null ? (displaySeconds === 0 ? null : displaySeconds) : bot.displaySeconds,
    }
  }

  const messages = computed<BotMessageTextType[]>(() => {
    if (!isKindEnabled.value) return []

    return botMessages.value.flatMap((msg) => {
      if (!msg.slots || msg.uiKey !== kind) return []
      if (!allowEmpty && !textOf(msg).trim()) return []
      return [buildMessage(msg)]
    })
  })

  return { messages }
}

/**
 * slots 表示 UI 向け。uiKey が一致し slots を持つメッセージを返す。
 * slots 内の {{icon userId}} は本文と同じくアイコン画像に置換する
 */
export function useFilteredSlotMessages(kind: UiKind, options: Options = {}) {
  const appStore = useAppStore()
  const { botMessages, data } = storeToRefs(appStore)
  const isKindEnabled = computed(() => !!data.value.ui.settings[kind])
  const { displaySeconds, userIconSize = 6 } = options

  const messages = computed<BotMessageType[]>(() => {
    if (!isKindEnabled.value) return []
    const getProfileImage = (userId: string) => appStore.userStats.get(userId)?.profileImage
    return botMessages.value.flatMap((msg) => {
      if (msg.uiKey !== kind || !msg.slots || Object.keys(msg.slots).length === 0) return []
      const slots = Object.fromEntries(
        Object.entries(msg.slots).map(([key, value]) => [
          key,
          typeof value === 'string' ? resolveIconPlaceholders(value, getProfileImage, userIconSize) : value,
        ])
      )
      return [
        {
          ...msg,
          slots,
          displaySeconds: displaySeconds != null ? (displaySeconds === 0 ? null : displaySeconds) : msg.displaySeconds,
        },
      ]
    })
  })

  return { messages }
}

/**
 * {{icon userId}} をユーザーアイコン画像に置換
 */
export function resolveIconPlaceholders(
  raw: string,
  getProfileImage?: (userId: string) => string | undefined,
  userIconSize = 6
): string {
  if (!getProfileImage) return raw

  return replaceUserIconMarkup(raw, (userId) => {
    const url = getProfileImage(userId)
    const size = userIconSize * 4
    return url ? `<img class="inline-block rounded-full" style="width:${size}px;height:${size}px" src="${url}" />` : ''
  })
}
