// src/manager/services/scoreRecordApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  DeleteScoreRecordResponseSchema,
  ScoreRecordListResponseSchema,
  type ScoreRecordType,
} from '@/types/api'
import { BaseApiClient } from './baseApiClient'

/** 得点・チームの記録帳 API */
class ScoreRecordApiService extends BaseApiClient {
  async list(): Promise<ScoreRecordType[]> {
    const response = await this.get(API_ACTION.listScoreRecords.action)
    this.validateResponse(response, '得点・チームの記録一覧の取得に失敗しました')
    return ScoreRecordListResponseSchema.parse(response.data)
  }

  async remove(number: number): Promise<void> {
    const response = await this.post(API_ACTION.deleteScoreRecord.action, { number })
    this.validateResponse(response, '得点・チームの記録の削除に失敗しました')
    DeleteScoreRecordResponseSchema.parse(response.data)
  }
}

export const scoreRecordApi = new ScoreRecordApiService()
