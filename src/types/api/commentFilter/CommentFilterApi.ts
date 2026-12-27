// src/types/api/commentFilter/CommentFilterApi.ts
import { z } from 'zod'

/**
 * コメントフィルタールール (データ定義)
 * プラグインは汎用エンジンで、商品固有の条件・動作は持たない。
 * 商品側の画面 (console など) が、開いている間だけルールを有効化する。
 *
 * 条件: ユーザーのタグ値が一致したとき
 * 動作:
 * - hide: コメントを消す (filterComment が false を返す)
 * - renameFromTag: 表示名を、指定タグの値に差し替える (タグが無ければ元の名前)
 */
export const CommentFilterRuleSchema = z.object({
  when: z.object({
    tagKey: z.string().min(1).max(100),
    equals: z.string().min(1).max(200),
  }),
  action: z.discriminatedUnion('type', [
    z.object({ type: z.literal('hide') }),
    z.object({ type: z.literal('renameFromTag'), tagKey: z.string().min(1).max(100) }),
  ]),
})
export type CommentFilterRuleType = z.infer<typeof CommentFilterRuleSchema>

/** ルールの所有者キー。同じ所有者の登録は上書き、空のルールで解除する */
export const CommentFilterOwnerSchema = z.string().min(1).max(100)

/** 有効化の上限。これを超える登録はエラーにする (静かに切り捨てない) */
export const MAX_COMMENT_FILTER_RULES = 50

/**
 * set-comment-filter-rules: リクエスト
 * rules が空なら、その所有者のルールを解除する。
 * 有効期間はサーバーが決める (ハートビートで送り直さないと失効する)。
 */
export const SetCommentFilterRulesRequestSchema = z.object({
  owner: CommentFilterOwnerSchema,
  rules: z.array(CommentFilterRuleSchema).max(MAX_COMMENT_FILTER_RULES),
})
export type SetCommentFilterRulesRequestType = z.infer<typeof SetCommentFilterRulesRequestSchema>

/**
 * set-comment-filter-rules: レスポンス
 * expiresAt は、この所有者のルールが失効する時刻 (解除時は null)。
 * 送る側は expiresAt より前に送り直す (ハートビート)。
 */
export const SetCommentFilterRulesResponseSchema = z.object({
  owner: CommentFilterOwnerSchema,
  ruleCount: z.number(),
  expiresAt: z.number().nullable(),
})
export type SetCommentFilterRulesResponseType = z.infer<typeof SetCommentFilterRulesResponseSchema>
