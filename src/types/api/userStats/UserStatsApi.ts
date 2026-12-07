// src/types/api/userStats/UserStatsApi.ts
// UserStats の操作結果まわりの API 型。
// - UserStatsPatchSchema: 外部 (ブラウザ) から変更できるフィールド
// - UserStatsControlSchema: サーバーが永続化する操作結果 (server/data/userStats.json)
// - load-user-stats / update-user-stats のリクエスト・レスポンス
import { daisyUIColor } from '@/types/core'
import { CommentBadgeSchema } from '@/types/core/CommentBadge'
import { z } from 'zod'
import { UserStatsControlFieldsType, UserStatsRecord, UserStatsRecordSchema } from './UserStatsRecordSchema'
import { WinnerSchema } from './WinnerSchema'

/**
 * 更新用 (set) で置き換えられるフィールド
 * Generator 独自のフィールドのみ。コメント由来の値 (tc / no / giftPrice など) は含めない。
 * score と badges は置換できない (score は addScore、badges は addBadges / removeBadges で更新する)。
 * 保存形式には残る (UserStatsControlSchema)。
 * ※ zod 4 は .pick().partial() だと default が効いて未指定が上書きされるため、明示的に定義している。
 */
export const UserStatsPatchSchema = z.object({
  order: z.number().optional(), // 席順。0 は席順なし (設定を外すときに送る)
  pinned: z.boolean().optional(), // ピン留め。false で外す
  team: z.enum(daisyUIColor).nullable().optional(),
  tags: z.record(z.string(), z.string()).optional(),
  title: z.string().optional(), // 称号 (二つ名)。set で置き換える。未設定は空文字
})
export type UserStatsPatch = z.infer<typeof UserStatsPatchSchema>

// UserStatsRecord の対応フィールドと型がずれたら、ここでコンパイルエラーになる
type Assert<T extends true> = T
export type _PatchMatchesRecord = Assert<UserStatsPatch extends Partial<UserStatsRecord> ? true : false>
// 操作結果の部品スキーマ (UserStatsControlFields) のうち、置換できるもの (score / badges 以外) と Patch が一致することを検査する
type PatchFields = Omit<UserStatsControlFieldsType, 'score' | 'badges'>
export type _PatchMatchesControlFields = Assert<
  UserStatsPatch extends Partial<PatchFields> ? (Partial<PatchFields> extends UserStatsPatch ? true : false) : false
>

/**
 * tags の key 単位の置換 (setTag)
 * - 指定した key の value だけを置き換える。他の key は変更しない (現在の tags を読まなくても安全に登録できる)
 * - value は文字列1つ。空文字 '' は「key を残して値を空にする」。key 自体を削除する操作はない (削除は UsersConsole の set.tags で行う)
 * - 入力検証の上限: key は 1〜USER_TAG_KEY_MAX_LENGTH 文字 (空白だけは不可)、value は 0〜USER_TAG_VALUE_MAX_LENGTH 文字
 *   ('__proto__' の key はサーバー側で弾く)
 */
export const USER_TAG_KEY_MAX_LENGTH = 50
export const USER_TAG_VALUE_MAX_LENGTH = 200

export const UserTagSetSchema = z.object({
  key: z
    .string()
    .min(1)
    .max(USER_TAG_KEY_MAX_LENGTH)
    .refine((key) => key.trim() !== '', 'key は空白だけにできません'),
  value: z.string().max(USER_TAG_VALUE_MAX_LENGTH),
})
export type UserTagSetType = z.infer<typeof UserTagSetSchema>

/**
 * 1ユーザーぶんの更新
 * - set: 指定したフィールドを上書き (tags は Record ごと置き換え。score / badges は含まれない)
 * - setTag: tags の指定した key の value だけを置き換える (他の key は変更しない)
 * - addScore: score に加算 (複数の操作元から同時に加点しても、取りこぼさない)
 * - removeBadges: badges から削除 (url + label が一致するもの)
 * - addBadges: badges に追加 (url + label の和集合)
 * 指定された操作は set → setTag → addScore → removeBadges → addBadges の順に適用する
 * (setTag は set の後なので、同じ更新に set.tags があっても、置き換え後の tags にこの key を上書きする)
 * (バッジは配列ごとの置き換えができない。追加・削除の差分だけを送るので、同時に付与されたバッジを消さない)
 * (set に score / badges を入れても無視される。スキーマが取り除くので、置換としては適用されない)
 * 同じ userId の更新が1リクエストに複数あるときは、配列の順に適用する
 */
export const UserStatsUpdateSchema = z
  .object({
    userId: z.string().min(1),
    set: UserStatsPatchSchema.optional(),
    setTag: UserTagSetSchema.optional(),
    addScore: z.number().finite().optional(),
    removeBadges: z.array(CommentBadgeSchema).optional(),
    addBadges: z.array(CommentBadgeSchema).optional(),
  })
  .refine(
    (u) =>
      u.set !== undefined ||
      u.setTag !== undefined ||
      u.addScore !== undefined ||
      u.removeBadges !== undefined ||
      u.addBadges !== undefined,
    'set / setTag / addScore / removeBadges / addBadges のいずれかが必要です'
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

/**
 * チーム自体の得点 (ユーザーに依らない)。チーム色ごとの値で、0 のチームは持たなくてよい
 * メンバーの得点とは別に保存し、チームの合計は「メンバーの合計 + チーム得点」で表示する
 */
export const TeamScoresSchema = z.partialRecord(z.enum(daisyUIColor), z.number().finite())
export type TeamScoresType = z.infer<typeof TeamScoresSchema>

/**
 * update-team-scores: リクエスト / レスポンス
 * - set: チーム得点を上書き / addScore: 加算 (マイナスで減算)。set → addScore の順に適用する
 */
export const TeamScoreUpdateSchema = z
  .object({
    team: z.enum(daisyUIColor),
    set: z.number().finite().optional(),
    addScore: z.number().finite().optional(),
  })
  .refine((u) => u.set !== undefined || u.addScore !== undefined, 'set / addScore のいずれかが必要です')
export type TeamScoreUpdateType = z.infer<typeof TeamScoreUpdateSchema>

export const TeamScoresUpdateRequestSchema = z.object({
  updates: z.array(TeamScoreUpdateSchema).min(1).max(daisyUIColor.length),
})
export type TeamScoresUpdateRequestType = z.infer<typeof TeamScoresUpdateRequestSchema>

export const TeamScoresUpdateResponseSchema = z.object({
  revision: z.number(),
  teamScores: TeamScoresSchema,
})
export type TeamScoresUpdateResponseType = z.infer<typeof TeamScoresUpdateResponseSchema>

/**
 * 操作結果のリセット対象
 * - score: ユーザーの得点 / teamScore: チーム自体の得点 / team: チーム所属
 * - tags: タグ / title: 二つ名 / badges: アプリ付与バッジ
 * 並び順 (order) とピン留め (pinned) はリセット対象に含めない
 */
export const UserStatsResetTargetSchema = z.enum(['score', 'teamScore', 'team', 'tags', 'title', 'badges'])
export type UserStatsResetTargetType = z.infer<typeof UserStatsResetTargetSchema>

export const UserStatsResetRequestSchema = z.object({
  targets: z
    .array(UserStatsResetTargetSchema)
    .min(1)
    .max(UserStatsResetTargetSchema.options.length)
    .refine((targets) => new Set(targets).size === targets.length, 'targets に同じ項目を複数指定できません'),
})

/**
 * サーバが保持する、ユーザーごとの操作結果 (永続化される。合成ビューの UserStatsRecord とは違い保存形式)
 * 更新用の Patch に、score / badges と管理用の値を足した形
 * rev: 最後に変更されたときのリビジョン (差分取得に使う)
 */
export const UserStatsControlSchema = UserStatsPatchSchema.extend({
  // score / badges は更新用 (Patch) には含めないが、保存形式には持つ
  score: z.number().optional(),
  badges: z.array(CommentBadgeSchema).optional(), // アプリ付与バッジ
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
 * - winner: 現在の優勝状態 (差分取得でも常に現在の値を返す。古い応答に winner がなくても default で読める)
 */
export const UserStatsLoadResponseSchema = z.object({
  revision: z.number(),
  isFull: z.boolean(),
  users: z.record(z.string(), UserStatsControlSchema),
  winner: WinnerSchema.nullable().default(null),
  // チーム自体の得点 (差分取得でも常に現在の値を返す。古い応答になくても default で読める)
  teamScores: TeamScoresSchema.default({}),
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
