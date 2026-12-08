// src/types/api/userStats/UserStatsRecordSchema.ts
// UserStats の部品スキーマと合成ビュー (UserStatsRecord)。
//
// - UserStatsIdentitySchema: ユーザー識別 (UserName 由来)。コメントで分かる、ユーザーの素の情報
// - UserStatsCommentStatsSchema: コメント由来の統計。コメントを受信するたびに更新される観測値
// - UserStatsControlFieldsSchema: 操作結果 (score / team など)。LiveConsole の手動操作で変わり、サーバーが永続化する
// - UserStatsEntrySchema: ユーザー識別 + コメント統計。コメントから分かる値だけの名簿 (UserStatsManager が保持する形)
// - UserStatsRecordSchema: 上記を合わせた合成ビュー。読み取り側が作る値であり、保存形式ではない
//   (保存されるのは UserStatsControlSchema)。実行時の形はフラットのまま (ネスト化はしない)
import { daisyUIColor } from '@/types/core'
import { CommentBadgeSchema } from '@/types/core/CommentBadge'
import { UserAccessLevelSchema, UserNameSchema } from '@/types/OmikenComment'
import { z } from 'zod'

/** ユーザー識別 (UserName 由来) */
export const UserStatsIdentitySchema = z.object({ ...UserNameSchema.shape })
export type UserStatsIdentityType = z.infer<typeof UserStatsIdentitySchema>

/** コメント由来の統計・プラットフォーム情報。操作結果は含まない */
export const UserStatsCommentStatsSchema = z.object({
  tc: z.number().default(0), // コメント数(総合)
  no: z.number().default(0), // コメント数(配信内)
  isSyoken: z.boolean().default(false), // その配信で初見かどうか
  giftPrice: z.number().default(0), // 個人ギフト金額
  lastVisit: z.number().default(() => Date.now()),
  lastComment: z.string().default(''), // 最後のコメント本文 (LiveConsole の「最新コメント」列用。未コメントは空文字)
  platformBadges: z.array(CommentBadgeSchema).default([]), // わんコメ由来バッジ（観測値）
  platformAccessLevel: UserAccessLevelSchema, // わんコメ由来のアクセスレベル（観測値）
})
export type UserStatsCommentStatsType = z.infer<typeof UserStatsCommentStatsSchema>

/** 操作結果 (score / team / order / pinned / tags / title / badges)。外部から変更できるフィールドは UserStatsPatchSchema */
export const UserStatsControlFieldsSchema = z.object({
  order: z.number().optional(), // 並び替え用（UI 側で自由に使える）
  pinned: z.boolean().optional(), // ピン留め (LiveConsole で操作。ユーザーリストの先頭に固定する)
  team: z.enum(daisyUIColor).nullable().default(null),
  score: z.number().default(0),
  tags: z.record(z.string(), z.string()).default({}), // タグ
  title: z.string().default(''), // 称号 (二つ名)。1ユーザーに1つ。未設定は空文字
  badges: z.array(CommentBadgeSchema).default([]), // アプリ付与バッジ ({ url, label }。url には data URL も入る)
})
export type UserStatsControlFieldsType = z.infer<typeof UserStatsControlFieldsSchema>

/**
 * コメント由来の名簿 1件 (UserStatsManager が保持する形)
 * ユーザー識別 + コメント統計のみ。操作結果 (score / team など) は持たない
 */
export const UserStatsEntrySchema = UserStatsIdentitySchema.merge(UserStatsCommentStatsSchema)
export type UserStatsEntry = z.infer<typeof UserStatsEntrySchema>

/**
 * 全体の訪問情報 (合成ビュー)
 * コメント由来の観測値 (UserStatsEntry) に、操作結果 (UserStatsControlFields) を重ねた値。
 * 読み取り側 (generator の UserStatsControlSync / サーバーの buildUserList) が作るものであり、保存形式ではない
 */
export const UserStatsRecordSchema = UserStatsEntrySchema.merge(UserStatsControlFieldsSchema)
export type UserStatsRecord = z.infer<typeof UserStatsRecordSchema>
