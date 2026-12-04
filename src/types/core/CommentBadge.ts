// src/types/core/CommentBadge.ts
// バッジ ({ url, label }) の共通スキーマ。
// - わんコメへ送信するコメントの badges (src/types/subscribe/SendCommentSchema)
// - UserStats のアプリ付与バッジ (src/types/api/userStats)
// の両方から使う。型がずれないよう、この1箇所だけで定義する
import { z } from 'zod'

// CommentBadgeSchema
export const CommentBadgeSchema = z.object({
  url: z.string(),
  label: z.string(),
})
export type CommentBadgeType = z.infer<typeof CommentBadgeSchema>
