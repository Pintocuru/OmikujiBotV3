import { z } from 'zod'
import { daisyUIColor } from '@/types/core/DaisyUiTheme'

/** 記録時点で固定するユーザー情報 */
export const ScoreRecordUserSchema = z.object({
  userId: z.string().min(1),
  userName: z.string(),
  profileImage: z.string(),
  score: z.number().finite(),
  team: z.enum(daisyUIColor).nullable(),
})
export type ScoreRecordUserType = z.infer<typeof ScoreRecordUserSchema>

/** 色ごとのチーム名。既定名も含め、記録時点の名前をすべて保存する */
export const ScoreRecordTeamNamesSchema = z.record(z.enum(daisyUIColor), z.string())
export type ScoreRecordTeamNamesType = z.infer<typeof ScoreRecordTeamNamesSchema>

export const ScoreRecordSchema = z.object({
  number: z.number().int().positive(),
  recordedAt: z.string().datetime(),
  title: z.string(),
  description: z.string(),
  users: z.array(ScoreRecordUserSchema),
  teamNames: ScoreRecordTeamNamesSchema,
})
export type ScoreRecordType = z.infer<typeof ScoreRecordSchema>

export const SaveScoreRecordRequestSchema = z.object({
  title: z.string().trim().max(100).default(''),
  description: z.string().trim().max(1000).default(''),
})
export type SaveScoreRecordRequestType = z.infer<typeof SaveScoreRecordRequestSchema>

export const SaveScoreRecordResponseSchema = z.object({
  record: ScoreRecordSchema,
  reset: z.literal(true),
})
export type SaveScoreRecordResponseType = z.infer<typeof SaveScoreRecordResponseSchema>

/** 記録一覧のレスポンス */
export const ScoreRecordListResponseSchema = z.array(ScoreRecordSchema)
export type ScoreRecordListResponseType = z.infer<typeof ScoreRecordListResponseSchema>

/** 記録削除リクエスト */
export const DeleteScoreRecordRequestSchema = z.object({ number: z.number().int().positive() })
export type DeleteScoreRecordRequestType = z.infer<typeof DeleteScoreRecordRequestSchema>

export const DeleteScoreRecordResponseSchema = z.object({ deleted: z.literal(true) })
export type DeleteScoreRecordResponseType = z.infer<typeof DeleteScoreRecordResponseSchema>
