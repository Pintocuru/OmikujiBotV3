// src/types/engine/trigger/ServerCondition.ts
import { z } from 'zod'

/**
 * サーバー接続条件の種類
 * connected: サーバーと通信できる場合のみ発動
 * offline: サーバーと通信できない場合のみ発動
 */
export const serverConditions = ['connected', 'offline'] as const

// スキーマと型の定義(不正な値・未設定は 'connected' に戻す。旧データ互換)
export const ServerConditionSchema = z.enum(serverConditions).default('connected').catch('connected')
export type ServerConditionType = z.infer<typeof ServerConditionSchema>
