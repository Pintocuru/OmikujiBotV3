// src/types/api/commentFilter/CommentFilterApi.ts
import { z } from 'zod'

const tagKeySchema = z.string().min(1).max(100)
const tagValueSchema = z.string().min(1).max(200)
/** 確率 (0〜1)。省略時は必ず実行する */
const probabilitySchema = z.number().min(0).max(1).optional()

/**
 * コメントフィルタールール (データ定義)
 * プラグインは汎用エンジンで、商品固有の条件・動作は持たない。
 * 商品側の画面 (console など) が、開いている間だけルールを有効化する。
 *
 * 条件 (when): ユーザーのタグ値で判定する。次のいずれか1つを指定する
 * - equals: タグ値が一致したとき
 * - oneOf: タグ値が候補のどれかに一致したとき (段階名のタグで「○○以上」を表すときなど)
 * - atLeast: タグ値を数値として読み、閾値以上のとき (数値でないタグは不一致)
 *
 * 動作 (action):
 * - hide: コメントを消す (filterComment が false を返す)
 * - renameFromTag: 表示名を、指定タグの値に差し替える (タグが無ければ元の名前)。
 *   読み上げ文の先頭に元の名前がある場合 (名前読み上げ設定) は、その部分も差し替える
 * - replaceText: 本文の語彙置換。置換ペアはルールデータで渡す (辞書は商品側が持つ)
 * - appendText: 本文の末尾に文字列を足す (probability で確率指定可)
 * - repeatTail: 本文末尾の数文字を繰り返す (probability で確率指定可)
 * - erodeText: 本文の各文字を指定確率で置換文字に変える (rate 1 で全文伏せ)
 * - appendNameSuffix: 表示名に接尾辞 (敬称など) を付ける。既に敬称が付いていれば付けない。
 *   読み上げ文の先頭に元の名前がある場合 (名前読み上げ設定) は、その部分にも付ける
 * - muteSpeech: 読み上げだけ止める (表示は残す)
 *
 * 本文加工 (replaceText / appendText / repeatTail / erodeText) は
 * 表示本文 (comment) と読み上げ文 (speechText) の両方に同じ加工を適用する。
 */
export const CommentFilterRuleSchema = z.object({
  when: z.union([
    z.object({ tagKey: tagKeySchema, equals: tagValueSchema }),
    z.object({ tagKey: tagKeySchema, oneOf: z.array(tagValueSchema).min(1).max(50) }),
    z.object({ tagKey: tagKeySchema, atLeast: z.number() }),
  ]),
  action: z.discriminatedUnion('type', [
    z.object({ type: z.literal('hide') }),
    z.object({ type: z.literal('renameFromTag'), tagKey: tagKeySchema }),
    z.object({
      type: z.literal('replaceText'),
      replacements: z
        .array(z.object({ from: z.string().min(1).max(100), to: z.string().max(200) }))
        .min(1)
        .max(100),
    }),
    z.object({
      type: z.literal('appendText'),
      text: z.string().min(1).max(200),
      probability: probabilitySchema,
    }),
    z.object({
      type: z.literal('repeatTail'),
      chars: z.number().int().min(1).max(10),
      times: z.number().int().min(1).max(10),
      probability: probabilitySchema,
    }),
    z.object({
      type: z.literal('erodeText'),
      rate: z.number().min(0).max(1),
      replacement: z.string().min(1).max(10),
    }),
    z.object({ type: z.literal('appendNameSuffix'), suffix: z.string().min(1).max(20) }),
    z.object({ type: z.literal('muteSpeech') }),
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
