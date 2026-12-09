// src/types/ui/comment/UserCommentSchema.ts
import { z } from 'zod'

/**
 * ユーザーコメント UserComment
 * - おみくじ(イベント)が反応したコメントと、その結果を、レス風に縦に積んで表示する
 * - コメント本文は BotMessage の origin、結果は bubble.message から取る
 * - 二つ名(UsersConsole の title)は、あれば必ず名前の前に出す
 */

// UserComment のコンポーネントセット
export const userCommentComponentSets = {
  standard: ['standard'],
} as const

export type UserCommentComponentSets = typeof userCommentComponentSets
export type UserCommentComponentSet = keyof UserCommentComponentSets
export type UserCommentComponentOf<S extends UserCommentComponentSet> = UserCommentComponentSets[S][number]
export type UserCommentComponent = UserCommentComponentOf<UserCommentComponentSet>

export const userCommentNameModes = ['userName', 'anonymous'] as const
export type UserCommentNameMode = (typeof userCommentNameModes)[number]

export const USER_COMMENT_MAX_ITEMS = 30

export const UserCommentSchema = z.object({
  component: z.string().min(1).default('standard').catch('standard'),
  maxItems: z.number().int().min(1).max(USER_COMMENT_MAX_ITEMS).default(8).catch(8),
  nameMode: z.enum(userCommentNameModes).default('userName').catch('userName'),
})
export type UserCommentType = z.infer<typeof UserCommentSchema>
