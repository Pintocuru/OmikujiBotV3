// src/common/MockUser/comments/commentThemes.ts
import type { LocaleType } from '@/types/OmikujiData'
import { COMMENTS_EN } from './CommentThemesEn'
import { COMMENTS_JA } from './CommentThemesJa'

export type CommentThemeKey = keyof typeof COMMENTS_JA.themes
export type CommentThemeOrAll = CommentThemeKey | 'all'
export const COMMENT_THEME_KEYS = Object.keys(COMMENTS_JA.themes) as CommentThemeKey[]

type LocaleComments = {
  common: readonly string[]
  themes: Record<CommentThemeKey, readonly string[]>
}

// 未対応の言語(韓国語など)は ja にフォールバックするため Partial にしている
// 言語を足すときは CommentThemesXx.ts を作り、ここへ追加する
const COMMENTS_BY_LOCALE: Partial<Record<LocaleType, LocaleComments>> = {
  ja: COMMENTS_JA,
  en: COMMENTS_EN,
}

const COMMON_RATE = 0.25
const pick = <T>(list: readonly T[]): T => list[Math.floor(Math.random() * list.length)]

export function pickTestComment(
  theme: CommentThemeOrAll,
  customComments?: readonly string[],
  locale: LocaleType = 'ja'
): string {
  if (customComments && customComments.length > 0) return pick(customComments)
  const comments = COMMENTS_BY_LOCALE[locale] ?? COMMENTS_JA
  if (Math.random() < COMMON_RATE) return pick(comments.common)
  if (theme === 'all') return pick(COMMENT_THEME_KEYS.flatMap((key) => comments.themes[key]))
  return pick(comments.themes[theme])
}
