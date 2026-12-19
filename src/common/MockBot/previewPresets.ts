// src/common/MockBot/previewPresets.ts
import type { LocaleType } from '@/types/OmikujiData'
import type { BotMessageSlotsType } from '@/types/generator'
import { GREETING_PRESETS_EN, OMIKUJI_PRESETS_EN } from './BotMessagePresetsEn'
import { GREETING_PRESETS_JA, OMIKUJI_PRESETS_JA } from './BotMessagePresetsJa'

/**
 * エディターのプレビューで使う Bot投稿文のプリセット。
 * string 配列のプリセット(greeting)と、構造化スロット付きのプリセット(omikuji)を
 * 同じ形 ({ text, slots? }) で返す。
 */
export type PreviewPreset = { text: string; slots?: BotMessageSlotsType }

type OmikujiPreset = { result: string; detail: string; subResult?: string; subDetail?: string }

const FALLBACK_LOCALE: LocaleType = 'ja'

// 未対応の言語は ja にフォールバックするため Partial
const OMIKUJI_BY_LOCALE: Partial<Record<LocaleType, readonly OmikujiPreset[]>> = {
  ja: OMIKUJI_PRESETS_JA,
  en: OMIKUJI_PRESETS_EN,
}
const GREETING_BY_LOCALE: Partial<Record<LocaleType, readonly string[]>> = {
  ja: GREETING_PRESETS_JA,
  en: GREETING_PRESETS_EN,
}

export type BotPresetKey = 'omikuji' | 'greeting'
export type PreviewPresetMode = 'cycle' | 'random'

const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]

// cycle モードの「押すたびに次へ」のカウンター(テーマごと)
const cycleCounters: Partial<Record<BotPresetKey, number>> = {}

/** テストで循環の起点を戻すためのヘルパー */
export const resetPreviewCycleCounters = () => {
  for (const key of Object.keys(cycleCounters)) delete cycleCounters[key as BotPresetKey]
}

const omikujiToPreset = (sample: OmikujiPreset): PreviewPreset => ({
  text: sample.result,
  slots: {
    result: sample.result,
    detail: sample.detail,
    ...(sample.subResult === undefined ? {} : { subResult: sample.subResult }),
    ...(sample.subDetail === undefined ? {} : { subDetail: sample.subDetail }),
  },
})

/** プリセットの件数(循環やテスト用) */
export const getPreviewMessageCount = (theme: BotPresetKey, locale: LocaleType = 'ja'): number => {
  if (theme === 'omikuji') return (OMIKUJI_BY_LOCALE[locale] ?? OMIKUJI_BY_LOCALE[FALLBACK_LOCALE]).length
  return (GREETING_BY_LOCALE[locale] ?? GREETING_BY_LOCALE[FALLBACK_LOCALE]).length
}

/** 指定位置のプリセット(index は循環) */
export const previewMessageAt = (theme: BotPresetKey, locale: LocaleType = 'ja', index: number): PreviewPreset => {
  if (theme === 'omikuji') {
    const list = OMIKUJI_BY_LOCALE[locale] ?? OMIKUJI_BY_LOCALE[FALLBACK_LOCALE]
    return omikujiToPreset(list[index % list.length])
  }
  const list = GREETING_BY_LOCALE[locale] ?? GREETING_BY_LOCALE[FALLBACK_LOCALE]
  return { text: list[index % list.length] }
}

/**
 * Bot投稿文のプリセットを1件選ぶ。
 * - custom があればそちらを優先する(TestComment のカスタム入力と同じ方針)
 * - mode: 'cycle' は押すたびに順番に循環 / 'random' はランダム
 */
export function pickPreviewMessage(
  theme: BotPresetKey,
  locale: LocaleType = 'ja',
  options?: { mode?: PreviewPresetMode; custom?: readonly string[] }
): PreviewPreset {
  const custom = options?.custom
  if (custom && custom.length > 0) {
    const mode = options?.mode ?? 'cycle'
    if (mode === 'random') return { text: pick(custom) }
    const counter = (cycleCounters[theme] ?? 0) + 1
    cycleCounters[theme] = counter
    return { text: custom[(counter - 1) % custom.length] }
  }
  const mode = options?.mode ?? 'cycle'
  if (mode === 'random') return previewMessageAt(theme, locale, Math.floor(Math.random() * getPreviewMessageCount(theme, locale)))
  const counter = (cycleCounters[theme] ?? 0) + 1
  cycleCounters[theme] = counter
  return previewMessageAt(theme, locale, counter - 1)
}
