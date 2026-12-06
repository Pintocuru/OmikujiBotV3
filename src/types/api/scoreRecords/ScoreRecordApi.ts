// src/types/api/scoreRecords/ScoreRecordApi.ts
import { z } from 'zod'
import { daisyUIColor } from '@/types/core/DaisyUiTheme'
import { TeamScoresSchema } from '../userStats/UserStatsApi'

/** 記録のタイトル・概要の最大文字数 (画面の入力欄と API の検証で共有する) */
export const SCORE_RECORD_TITLE_MAX = 100
export const SCORE_RECORD_DESCRIPTION_MAX = 1000

/** 記録時点で固定するユーザー情報 (チームに所属している、または得点があるユーザーだけを記録する) */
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
  teamScores: TeamScoresSchema.default({}), // 記録時点のチーム自体の得点 (0 のチームは含まない)。古い記録は空
  teamNames: ScoreRecordTeamNamesSchema,
})
export type ScoreRecordType = z.infer<typeof ScoreRecordSchema>

export const SaveScoreRecordRequestSchema = z.object({
  title: z.string().trim().max(SCORE_RECORD_TITLE_MAX).default(''),
  description: z.string().trim().max(SCORE_RECORD_DESCRIPTION_MAX).default(''),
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

/** update-score-record: 記録のタイトル・概要・日時・得点を直す。users / teamScores を渡したときはその内容で置き換える。指定しなかった項目はそのまま */
export const UpdateScoreRecordRequestSchema = z
  .object({
    number: z.number().int().positive(),
    title: z.string().trim().max(SCORE_RECORD_TITLE_MAX).optional(),
    description: z.string().trim().max(SCORE_RECORD_DESCRIPTION_MAX).optional(),
    /**
     * '(params?: string | { abort?: boolean | undefined; precision?: number | null | undefined; offset?: boolean | undefined; local?: boolean | undefined; error?: string | $ZodErrorMap<$ZodIssueInvalidStringFormat> | undefined; message?: string | undefined; } | undefined): ZodString' は非推奨です。ts(6385)
schemas.d.cts(163, 9): この宣言はここで非推奨とマークされました。
     */
    recordedAt: z.string().datetime().optional(),
    users: z.array(ScoreRecordUserSchema).optional(),
    teamScores: TeamScoresSchema.optional(),
  })
  .refine(
    (r) =>
      r.title !== undefined ||
      r.description !== undefined ||
      r.recordedAt !== undefined ||
      r.users !== undefined ||
      r.teamScores !== undefined,
    'title / description / recordedAt / users / teamScores のいずれかが必要です'
  )
export type UpdateScoreRecordRequestType = z.infer<typeof UpdateScoreRecordRequestSchema>

export const UpdateScoreRecordResponseSchema = z.object({ record: ScoreRecordSchema })
export type UpdateScoreRecordResponseType = z.infer<typeof UpdateScoreRecordResponseSchema>

/** delete-score-record: 通し番号は再利用しない (次の記録の番号は減らない) */
export const DeleteScoreRecordRequestSchema = z.object({ number: z.number().int().positive() })
export type DeleteScoreRecordRequestType = z.infer<typeof DeleteScoreRecordRequestSchema>
