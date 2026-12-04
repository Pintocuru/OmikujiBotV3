// src/types/api/streamActivity/StreamActivityApi.ts
// 配信 (枠) ごとのユーザー活動履歴 (コメント数・ギフト金額) を閲覧する API の型。読み取りと削除だけで、値を書き換える API はない。
// 保存ファイル (server/data/stream-activity/<streamId>.json) は { streamId, users: { userId: { userName, profileImage, tc, no, giftPrice } } }
import { z } from 'zod'
import { StreamIdSchema } from '../game'

/**
 * list-stream-activities: 一覧の1件 (更新日時の新しい順)
 * - updatedAt: ファイルの更新日時 (ms)
 * - userCount: その枠のユーザー数
 */
export const StreamActivityListItemSchema = z.object({
  streamId: StreamIdSchema,
  updatedAt: z.number(),
  userCount: z.number(),
})
export type StreamActivityListItemType = z.infer<typeof StreamActivityListItemSchema>

/**
 * 1ユーザーの、その枠での活動
 * - tc: 個人コメント総数 / no: その枠での個人コメント数 / giftPrice: その枠でのギフト金額の累計 (円に概算)
 * - userName / profileImage: 名前・アイコンを保存する前のファイルには無いので、空になる (画面は userId を表示する)
 */
export const StreamActivityUserSchema = z.object({
  userId: z.string(),
  userName: z.string().default(''),
  profileImage: z.string().default(''),
  tc: z.number(),
  no: z.number(),
  giftPrice: z.number(),
})
export type StreamActivityUserType = z.infer<typeof StreamActivityUserSchema>

/**
 * load-stream-activity: レスポンス (1枠ぶん)
 */
export const StreamActivityDataSchema = z.object({
  streamId: StreamIdSchema,
  users: z.array(StreamActivityUserSchema),
})
export type StreamActivityDataType = z.infer<typeof StreamActivityDataSchema>
