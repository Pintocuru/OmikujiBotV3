// src/types/api/game/GameStateSchema.ts
import { idSchema } from '@/types/core'
import { z } from 'zod'

/**
 * 個別の記録（1回ごとの実行結果）
 */
export const GameLogSchema = z.object({
  id: idSchema,
  userId: z.string(), // 実行者のユーザーID
  userName: z.string().optional(), // 実行者の表示名(閲覧用。過去の保存データにはない)
  score: z.number(), // ランキング判定用のメイン数値
  item: z.string().optional(), // 汎用string(ランキングでは表示用の得点 label を入れる)
  flag: z.boolean().optional(), // 汎用boolean
  createdAt: z.number().default(() => Date.now()), // 記録日時（ISO 8601形式）
})
export type GameLogType = z.infer<typeof GameLogSchema>

/**
 * ユーザーごとの累計統計
 */
export const UserStatsSchema = z.object({
  userId: z.string(),
  totalDraws: z.number().default(0), // 累計実行回数（上限チェック用）
  totalPoints: z.number().default(0), // 累計ポイント
  totalWins: z.number().default(0), // 累計勝利回数
  bestScore: z.number().default(0), // 自己ベストスコア
  profileImage: z.string().optional(), // アイコンの URL(閲覧用。https のみ。過去の保存データ・アイコンのないユーザーにはない)
})
export type UserStatsType = z.infer<typeof UserStatsSchema>

/**
 * 画面に出す名前と見出し (記録する側が渡す。記録のたびに渡され、最新のもので上書きされる)
 * - 渡されていない項目は、画面が eventKey と既定の見出しにフォールバックする
 */
export const GameDisplaySchema = z.object({
  label: z.string().max(100).optional(), // eventKey の表示名 (例: 'おみくじ')
  scoreLabel: z.string().max(100).optional(), // score の見出し (例: 'スコア'、'ポイント')
  itemLabel: z.string().max(100).optional(), // item の見出し (例: '運勢')
  flagLabel: z.string().max(100).optional(), // flag の見出し (例: '当たり')
})
export type GameDisplayType = z.infer<typeof GameDisplaySchema>

/**
 * ゲーム全体のステート
 */
export const GameStateSchema = z.object({
  eventKey: z.string().default(''), // 使用中のイベントID
  userMap: z.record(z.string(), UserStatsSchema).default({}), // ユーザー累計統計（Map）
  logs: z.array(GameLogSchema).default([]), // 全実行履歴（配列）
  display: GameDisplaySchema.optional(), // 表示名・見出し (過去の保存データにはない)
})
export type GameStateType = z.infer<typeof GameStateSchema>
