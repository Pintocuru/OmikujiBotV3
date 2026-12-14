// src/types/ui/comment/UserCommentSchema.ts
import { z } from 'zod'

/**
 * ユーザーコメント UserComment
 * - standard: おみくじ(イベント)が反応したコメントと、その結果を、レス風に縦に積んで表示する
 * - Product の追加セットでは、全コメントを表示するものもある
 * - 表示件数は設定にせず、直近分だけを保持する
 */

// UserComment のコンポーネントセット(本体分。Product の追加セットは Product 側で登録する)
export const userCommentComponentSets = {
  standard: ['standard'],
} as const

export type UserCommentComponentSets = typeof userCommentComponentSets
export type UserCommentComponentSet = keyof UserCommentComponentSets
export type UserCommentComponentOf<S extends UserCommentComponentSet> = UserCommentComponentSets[S][number]
export type UserCommentComponent = UserCommentComponentOf<UserCommentComponentSet>

/** 保持する直近コメント数。画面を埋めるのに十分な数として固定する */
export const USER_COMMENT_HISTORY_LIMIT = 50

/** 名前の横に表示できるタグキーの最大数 */
export const USER_COMMENT_TAG_KEY_LIMIT = 2

export const UserCommentSchema = z.object({
  component: z.string().min(1).default('standard').catch('standard'),
  // 表示するタグキー(最大2つ。初期値は空)。値そのものは UsersConsole の tags から引く
  tagKeys: z
    .array(z.string().catch(''))
    .default([])
    .catch([])
    .transform((keys) => keys.slice(0, USER_COMMENT_TAG_KEY_LIMIT)),
})
export type UserCommentType = z.infer<typeof UserCommentSchema>
