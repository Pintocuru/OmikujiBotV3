// src/types/ui/bot/KujibikiPanelSchema.ts
import { z } from 'zod'
import { enterMotions } from '../../OmikujiData/assets/EnterMotionSchema'
import { CharacterReferenceSchema } from '../../OmikujiData/assets/CharacterSchema'

// KujibikiPanel のコンポーネントセット
export const kujibikiComponentSets = {
  standard: ['omikuji', 'tarot'],
} as const

export type KujibikiComponentSets = typeof kujibikiComponentSets
export type KujibikiComponentSet = keyof KujibikiComponentSets

// セット別の ID 型
export type KujibikiComponentOf<S extends KujibikiComponentSet> = KujibikiComponentSets[S][number]

// 全 ID
export type KujibikiComponent = KujibikiComponentOf<KujibikiComponentSet>

/**
 * くじ引き KujibikiPanel
 */
export const KujibikiPanelSchema = z.object({
  component: z.string().default('omikuji'),
  enterMotion: z.enum(enterMotions).default('slideUp').catch('slideUp'), // 登場モーション
  leaveMotion: z.enum(enterMotions).optional().catch(undefined), // 退場モーション(未設定は登場と同じ)
  displaySeconds: z.number().min(0).max(60).default(10).catch(10),
  character: CharacterReferenceSchema.default(() => CharacterReferenceSchema.parse({})), // フレームに使うキャラクターと表情(未選択時は characterKey が空文字)
  iconSize: z.number().optional(),
})
export type KujibikiPanelType = z.infer<typeof KujibikiPanelSchema>
