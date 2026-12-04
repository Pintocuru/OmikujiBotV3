// server/core/handlers/scoreRecordHandler.ts
import type { ApiResult } from '@server/types'
import { badRequest, fail, guard, ok } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { HTTP } from '@server/core/constants'
import { DeleteScoreRecordRequestSchema } from '@/types/api'
import { deleteScoreRecord, listScoreRecords } from '@server/core/services/scoreRecordService'

/** 保存済みの得点・チーム記録を一覧取得 */
export async function list(): Promise<ApiResult> {
  return guard('List score records', 'Failed to list score records', async () =>
    ok(await listScoreRecords())
  )
}

/** 記録を削除する */
export async function remove(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(DeleteScoreRecordRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return guard('Delete score record', 'Failed to delete score record', async () => {
    const deleted = await deleteScoreRecord(parsed.data.number)
    if (!deleted) return fail(HTTP.NOT_FOUND, 'Score record not found')
    return ok({ deleted: true })
  })
}
