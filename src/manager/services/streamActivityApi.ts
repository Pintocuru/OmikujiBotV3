// src/manager/services/streamActivityApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  StreamActivityDataSchema,
  StreamActivityDataType,
  StreamActivityListItemSchema,
  StreamActivityListItemType,
} from '@/types/api'
import { BaseApiClient } from './baseApiClient'

/**
 * 配信ごとのユーザー活動履歴 (server/data/stream-activity/<streamId>.json) の API
 * 閲覧と削除だけ (集計はコメントの記録からサーバーが行う。ここから値は書き換えられない)
 */
class StreamActivityApiService extends BaseApiClient {
  /**
   * 保存済みの枠の一覧 (更新日時の新しい順)
   */
  async listStreamActivities(): Promise<StreamActivityListItemType[]> {
    const response = await this.get<unknown[]>(API_ACTION.listStreamActivities.action)
    this.validateResponse(response, '活動の記録の一覧の取得に失敗しました')

    return response.data.map((item) => StreamActivityListItemSchema.parse(item))
  }

  /**
   * 1枠ぶんを取得 (存在しない場合は null)
   */
  async loadStreamActivity(streamId: string): Promise<StreamActivityDataType | null> {
    const response = await this.get(API_ACTION.loadStreamActivity.action, { streamId })
    if (response.code === 404) return null
    this.validateResponse(response, '活動の記録の読み込みに失敗しました')

    return StreamActivityDataSchema.parse(response.data)
  }

  /**
   * 1枠ぶんを削除 (進行中の枠は、サーバーが 409 で断る)
   */
  async deleteStreamActivity(streamId: string): Promise<void> {
    const response = await this.post(API_ACTION.deleteStreamActivity.action, { streamId })
    this.validateResponse(response, '活動の記録の削除に失敗しました')
  }
}

export const streamActivityApi = new StreamActivityApiService()
