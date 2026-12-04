// src/types/api/userStats/UserStatsApi.ts
// UserStats の操作結果まわりの API 型。
// - UserStatsPatchSchema: 外部 (ブラウザ) から変更できるフィールド
// - UserStatsControlSchema: サーバーが永続化する操作結果 (server/data/userStats.json)
// - load-user-stats / update-user-stats のリクエスト・レスポンス
import { daisyUIColor } from '@/types/core'
import { CommentBadgeSchema } from '@/types/core/CommentBadge'
import { z } from 'zod'
import {
  UserStatsControlFieldsSchema,
  UserStatsControlFieldsType,
  UserStatsRecord,
  UserStatsRecordSchema,
} from './UserStatsRecordSchema'

/**
 * 外部 (ブラウザ) から変更できるフィールド
 * Generator 独自のフィールドのみ。コメント由来の値 (tc / no / giftPrice など) は含めない。
 * ※ zod 4 は .pick().partial() だと default が効いて未指定が上書きされるため、明示的に定義している。
 */
export const UserStatsPatchSchema = z.object({
  order: z.number().optional(), // 席順。0 は席順なし (設定を外すときに送る)
  pinned: z.boolean().optional(), // ピン留め。false で外す
  team: z.enum(daisyUIColor).nullable().optional(),
  score: z.number().optional(),
  tags: z.array(z.string()).optional(),
  title: z.string().optional(), // 称号 (二つ名)。set で置き換える。未設定は空文字
  badges: z.array(CommentBadgeSchema).optional(), // アプリ付与バッジ。配列ごと置き換え (set)
})
export type UserStatsPatch = z.infer<typeof UserStatsPatchSchema>

// UserStatsRecord の対応フィールドと型がずれたら、ここでコンパイルエラーになる
type Assert<T extends true> = T
export type _PatchMatchesRecord = Assert<UserStatsPatch extends Partial<UserStatsRecord> ? true : false>
// 操作結果の部品スキーマ (UserStatsControlFields) と Patch の対応も、ここで検査する
export type _PatchMatchesControlFields = Assert<
  UserStatsPatch extends Partial<UserStatsControlFieldsType>
    ? Partial<UserStatsControlFieldsType> extends UserStatsPatch
      ? true
      : false
    : false
>

/**
 * 1ユーザーぶんの更新
 * - set: 指定したフィールドを上書き (tags / badges は配列ごと置き換え)
 * - addScore: score に加算 (複数の操作元から同時に加点しても、取りこぼさない)
 * - addBadges: badges に追加 (url + label の和集合)
 * 指定された操作は set → addScore → addBadges の順に適用する
 */
export const UserStatsUpdateSchema = z
  .object({
    userId: z.string().min(1),
    set: UserStatsPatchSchema.optional(),
    addScore: z.number().finite().optional(),
    addBadges: z.array(CommentBadgeSchema).optional(),
  })
  .refine(
    (u) => u.set !== undefined || u.addScore !== undefined || u.addBadges !== undefined,
    'set / addScore / addBadges のいずれかが必要です'
  )
export type UserStatsUpdateType = z.infer<typeof UserStatsUpdateSchema>

/**
 * update-user-stats: リクエスト / レスポンス
 */
export const UserStatsUpdateRequestSchema = z.object({
  updates: z.array(UserStatsUpdateSchema).min(1).max(200),
})
export type UserStatsUpdateRequestType = z.infer<typeof UserStatsUpdateRequestSchema>

export const UserStatsUpdateResponseSchema = z.object({
  revision: z.number(),
  updated: z.number(),
})
export type UserStatsUpdateResponseType = z.infer<typeof UserStatsUpdateResponseSchema>

/** 操作結果のリセット範囲 */
export const UserStatsResetScopeSchema = z.enum(['score', 'management', 'awards', 'all'])
export type UserStatsResetScopeType = z.infer<typeof UserStatsResetScopeSchema>

export const UserStatsResetRequestSchema = z.object({ scope: UserStatsResetScopeSchema })

/**
 * サーバが保持する、ユーザーごとの操作結果 (永続化される。合成ビューの UserStatsRecord とは違い保存形式)
 * rev: 最後に変更されたときのリビジョン (差分取得に使う)
 */
export const UserStatsControlSchema = UserStatsPatchSchema.extend({
  rev: z.number(),
  updatedAt: z.number(),
  // 手動で追加したユーザー (コメントしない ROM 勢など)。コメント由来の記録がないため、名前もここで持つ
  isManual: z.boolean().optional(),
  userName: z.string().optional(),
  // 手動ユーザーを削除した印。差分取得 (since) で削除を伝えるため、レコードは消さずに残す
  isRemoved: z.boolean().optional(),
})
export type UserStatsControlType = z.infer<typeof UserStatsControlSchema>

/**
 * load-user-stats: レスポンス
 * - since 以降に変更されたユーザーだけを返す
 * - isFull が true のときは全件。受け取り側は保持している操作結果を、この内容で置き換える
 *   (since 未指定 / リセット後 / サーバ側のリビジョンより先の値を持っているとき)
 */
export const UserStatsLoadResponseSchema = z.object({
  revision: z.number(),
  isFull: z.boolean(),
  users: z.record(z.string(), UserStatsControlSchema),
})
export type UserStatsLoadResponseType = z.infer<typeof UserStatsLoadResponseSchema>

/**
 * seed-mock-users (開発サーバー専用): リクエスト / レスポンス
 * コメント由来のユーザーとして、ダミーのユーザーを追加する (開発サーバーにはわんコメがなく、コメントが来ないため)
 * リクエストは合成ビュー (UserStatsRecord) の形を受け取る。サーバー側でコメント由来の値だけを名簿に載せる
 */
export const SeedMockUsersRequestSchema = z.object({
  users: z.array(UserStatsRecordSchema).min(1).max(300),
})
export type SeedMockUsersRequestType = z.infer<typeof SeedMockUsersRequestSchema>

export const SeedMockUsersResponseSchema = z.object({
  added: z.number(),
})
export type SeedMockUsersResponseType = z.infer<typeof SeedMockUsersResponseSchema>
