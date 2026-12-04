// server/core/handlers/scoreRecordHandler.ts
import type { ApiResult } from '@server/types'
import { guard, ok } from '@server/core/utils/result'
import { listScoreRecords } from '@server/core/services/scoreRecordService'

/** 保存済みの得点・チーム記録を一覧取得 */
export async function list(): Promise<ApiResult> {
  return guard('List score records', 'Failed to list score records', async () =>
    ok(await listScoreRecords())
  )
}
