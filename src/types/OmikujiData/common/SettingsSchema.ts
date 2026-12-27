// src/types/OmikujiData/common/SettingsSchema.ts
import { z } from 'zod'
import { daisyUIColor, ThemeSchema } from '@/types/core/DaisyUiTheme'
import { normalizedObject } from '@/types/core/ParsedDefault'

export const commentModeTypes = ['OneComme'] as const
export type CommentModeType = (typeof commentModeTypes)[number]

// value は保存される値、label は各言語の自称で表記した表示名(i18n 文言には入れない)
export const locales = [
  { value: 'ja', label: '日本語' },
  { value: 'en', label: 'English' },
] as const
export type LocaleType = (typeof locales)[number]['value']

// 配信中にゲーム(GameScript)が話す言語。エディターの表示言語(locales)とは別に持つ
export const gameLocales = [
  { value: 'ja', label: '日本語' },
  { value: 'en', label: 'English' },
  { value: 'ko', label: '한국어' },
] as const
export type GameLocaleType = (typeof gameLocales)[number]['value']
export const DEFAULT_GAME_LOCALE: GameLocaleType = 'ja'

const GeneratorSettingsSchema = z.object({
  commentType: z.enum(commentModeTypes).default('OneComme').catch('OneComme'),
  soundEnabled: z.boolean().default(true).catch(true),
  basicDelaySeconds: z.number().min(0).max(5).default(1).catch(1),
  showCooldownNotice: z.boolean().default(true).catch(true),
  locale: z
    .enum(gameLocales.map((l) => l.value) as [GameLocaleType, ...GameLocaleType[]])
    .default(DEFAULT_GAME_LOCALE)
    .catch(DEFAULT_GAME_LOCALE),
})

const EditorSettingsSchema = z.object({
  locale: z
    .enum(locales.map((l) => l.value) as [LocaleType, ...LocaleType[]])
    .default('ja')
    .catch('ja'),
})

const DeveloperSettingsSchema = z.object({
  daisyUiTheme: ThemeSchema,
})

/** ポン出しボタンの表示名の最大文字数 (エディターの入力欄) */
export const PAD_LABEL_MAX = 20

/** ポン出しボタン1個の見た目。不正な値は未指定 (番号・既定色の表示) に戻す */
const PadStyleSchema = z
  .object({
    label: z.string().optional().catch(undefined),
    color: z.enum(daisyUIColor).optional().catch(undefined),
  })
  .catch({})
export type PadStyleType = z.infer<typeof PadStyleSchema>

/** padId ごとの見た目。同じボタンを使うイベントで共通 */
const PadSettingsSchema = z.record(z.string(), PadStyleSchema).default({}).catch({})

export const SettingsSchema = z.object({
  pads: PadSettingsSchema,
  generator: normalizedObject(GeneratorSettingsSchema, 'settings.generator'),
  editor: normalizedObject(EditorSettingsSchema, 'settings.editor'),
  developer: normalizedObject(DeveloperSettingsSchema, 'settings.developer'),
})

export type SettingsType = z.infer<typeof SettingsSchema>
