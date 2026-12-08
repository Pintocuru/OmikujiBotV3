// src/types/api/userStats/UserListSchema.ts
// LiveConsole が使うユーザーリスト (load-users) の型
// サーバーが、コメント由来のユーザーと、手動で追加したユーザーに、操作結果 (score / team など) を合わせて返す。
import { daisyUIColor } from '@/types/core'
import { CommentBadgeSchema } from '@/types/core/CommentBadge'
import { UserAccessLevelSchema } from '@/types/OmikenComment'
import { z } from 'zod'
import { TeamScoresSchema } from './UserStatsApi'
import { WinnerSchema } from './WinnerSchema'

/**
 * ユーザーリストの1件
 * - isManual: 手動で追加したユーザー (コメントしていない人。userId は 'manual:' で始まる)
 * - score / team / order / pinned / tags / title / badges は、操作結果 (update-user-stats) の値
 * - platformBadges / platformAccessLevel は、コメントから観測したわんコメ由来の情報
 */
export const UserListItemSchema = z.object({
  userId: z.string(),
  userName: z.string(),
  profileImage: z.string().default(''),
  isManual: z.boolean().default(false),
  commentCount: z.number().default(0), // コメント数(総合)
  streamCommentCount: z.number().default(0), // この配信 (枠) でのコメント数。手動ユーザーは 0
  giftPrice: z.number().default(0), // この配信 (枠) でのギフト金額の累計 (円に概算)。手動ユーザーは 0
  lastCommentAt: z.number().default(0), // 最後のコメントの時刻 (ms)。コメントしていなければ 0
  lastComment: z.string().default(''), // 最後のコメント本文。コメントしていなければ空文字
  score: z.number().default(0),
  team: z.enum(daisyUIColor).nullable().default(null),
  order: z.number().nullable().default(null),
  pinned: z.boolean().default(false), // ピン留め (LiveConsole のユーザーリストで、常に先頭に表示する)
  tags: z.record(z.string(), z.string()).default({}),
  title: z.string().default(''), // 称号 (二つ名)。未設定は空文字
  badges: z.array(CommentBadgeSchema).default([]), // アプリ付与バッジ ({ url, label })
  platformBadges: z.array(CommentBadgeSchema).default([]), // わんコメ由来バッジ（観測値）
  platformAccessLevel: UserAccessLevelSchema, // わんコメ由来のアクセスレベル（観測値）
})
export type UserListItemType = z.infer<typeof UserListItemSchema>

/**
 * load-users: レスポンス
 */
export const UserListResponseSchema = z.object({
  revision: z.number(), // 操作結果のリビジョン
  users: z.array(UserListItemSchema),
  teamScores: TeamScoresSchema.default({}), // チーム自体の得点
  winner: WinnerSchema.nullable().default(null), // 優勝状態 (古い応答に winner がなくても default で読める)
})

export type UserListResponseType = z.infer<typeof UserListResponseSchema>

/**
 * add-manual-user: リクエスト / レスポンス
 */
/** 手動で追加するユーザーの名前の最大文字数 (画面の入力欄と API の検証で共有する) */
export const MANUAL_USER_NAME_MAX = 50

export const AddManualUserRequestSchema = z.object({
  userName: z.string().trim().min(1).max(MANUAL_USER_NAME_MAX),
})

export type AddManualUserRequestType = z.infer<typeof AddManualUserRequestSchema>

export const AddManualUserResponseSchema = z.object({
  userId: z.string(),
  revision: z.number(),
})

export type AddManualUserResponseType = z.infer<typeof AddManualUserResponseSchema>

/**
 * remove-manual-user: リクエスト
 */
export const RemoveManualUserRequestSchema = z.object({
  userId: z.string().min(1),
})

export type RemoveManualUserRequestType = z.infer<typeof RemoveManualUserRequestSchema>
