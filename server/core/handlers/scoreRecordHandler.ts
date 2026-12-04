// server/core/handlers/scoreRecordHandler.ts
import type { ApiResult } from '@server/types'
import { HTTP } from '@server/core/constants'
import { badRequest, fail, guard, ok } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { DeleteScoreRecordRequestSchema, UpdateScoreRecordRequestSchema } from '@/types/api'
import * as scoreRecordService from '@server/core/services/scoreRecordService'

const NOT_FOUND = 'Score record not found'

/** 保存済みの得点・チーム記録を一覧取得 */
export async function list(): Promise<ApiResult> {
  return guard('List score records', 'Failed to list score records', async () =>
    ok(await scoreRecordService.listScoreRecords())
  )
}

/** 記録のタイトル・概要を直す (得点やユーザーは変えない) */
export async function update(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(UpdateScoreRecordRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  const { number, ...patch } = parsed.data
  return guard<unknown>('Update score record', 'Failed to update score record', async () => {
    const record = await scoreRecordService.updateScoreRecord(number, patch)
    if (!record) return fail(HTTP.NOT_FOUND, NOT_FOUND)
    console.info(`✏️ Updated score record #${number}`)
    return ok({ record })
  })
}

/** 記録を削除する (通し番号は再利用しない) */
export async function remove(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(DeleteScoreRecordRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return guard<unknown>('Delete score record', 'Failed to delete score record', async () => {
    if (!(await scoreRecordService.deleteScoreRecord(parsed.data.number))) return fail(HTTP.NOT_FOUND, NOT_FOUND)
    console.info(`🗑️ Deleted score record #${parsed.data.number}`)
    return ok({ deleted: true })
  })
}
