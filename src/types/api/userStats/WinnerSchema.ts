// src/types/api/userStats/WinnerSchema.ts
// 優勝宣言 (Winner Declaration) の API 型。
// 優勝は得点の自動判定ではなく、配信者が UsersConsole のボタンで宣言する (サーバーは計算しない)。
// チーム優勝と個人優勝は独立に持ち、片方だけの宣言もできる。
// 得点のスナップショットは持たない。表示する得点は、常に現在の得点を使う。
import { daisyUIColor } from '@/types/core'
import { z } from 'zod'

/** 優勝状態 (状態全体では winner: WinnerType | null。null = 優勝なし) */
export const WinnerSchema = z.object({
  team: z.enum(daisyUIColor).nullable().default(null), // 優勝チーム (色)
  userId: z.string().nullable().default(null), // 優勝ユーザー
  declaredAt: z.number(), // 最後に宣言が変わった時刻 (ms)
})
export type WinnerType = z.infer<typeof WinnerSchema>

/**
 * declare-winner: リクエスト
 * - 含まれる項目だけを置き換える (null はその項目の解除。両項目 null なら優勝状態全体を null にする)
 * - team / userId のどちらかが必要
 */
export const DeclareWinnerRequestSchema = z
  .object({
    team: z.enum(daisyUIColor).nullable().optional(),
    userId: z.string().min(1).nullable().optional(),
  })
  .refine((r) => r.team !== undefined || r.userId !== undefined, 'team / userId のどちらかが必要です')
export type DeclareWinnerRequestType = z.infer<typeof DeclareWinnerRequestSchema>

/** declare-winner: レスポンス */
export const DeclareWinnerResponseSchema = z.object({
  revision: z.number(),
  winner: WinnerSchema.nullable(),
})
export type DeclareWinnerResponseType = z.infer<typeof DeclareWinnerResponseSchema>
