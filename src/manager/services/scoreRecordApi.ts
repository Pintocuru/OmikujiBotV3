// src/manager/services/scoreRecordApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  ScoreRecordListResponseSchema,
  UpdateScoreRecordResponseSchema,
  type ScoreRecordType,
  type UpdateScoreRecordRequestType,
} from '@/types/api'
import { BaseApiClient } from './baseApiClient'

/** 得点・チームの記録帳 API */
class ScoreRecordApiService extends BaseApiClient {
  async list(): Promise<ScoreRecordType[]> {
    const response = await this.get(API_ACTION.listScoreRecords.action)
    this.validateResponse(response, '得点・チームの記録一覧の取得に失敗しました')
    return ScoreRecordListResponseSchema.parse(response.data)
  }

  /** 記録のタイトル・概要を直す (得点やユーザーは変えない) */
  async update(input: UpdateScoreRecordRequestType): Promise<ScoreRecordType> {
    const response = await this.post(API_ACTION.updateScoreRecord.action, input)
    this.validateResponse(response, '記録の修正に失敗しました')
    return UpdateScoreRecordResponseSchema.parse(response.data).record
  }

  /** 記録を削除する (通し番号は再利用されない) */
  async remove(number: number): Promise<void> {
    const response = await this.post(API_ACTION.deleteScoreRecord.action, { number })
    this.validateResponse(response, '記録の削除に失敗しました')
  }
}

export const scoreRecordApi = new ScoreRecordApiService()
