// server/core/handlers/commentFilterHandler.ts
// コメントフィルタールールの有効化を受け付ける。
// ルールの中身はデータで、商品固有の知識はここにもエンジンにも無い。
// 有効期間はサーバーが決め、画面側はハートビートで送り直す。閉じれば失効する。
import { ApiResult } from '@server/types'
import { ok, badRequest } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { SetCommentFilterRulesRequestSchema, type SetCommentFilterRulesResponseType } from '@/types/api'
import { setCommentFilterRules } from '@server/core/commentFilters'

export async function setRules(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SetCommentFilterRulesRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  const { owner, rules } = parsed.data
  const expiresAt = setCommentFilterRules(owner, rules)
  const response: SetCommentFilterRulesResponseType = { owner, ruleCount: rules.length, expiresAt }
  return ok(response)
}
