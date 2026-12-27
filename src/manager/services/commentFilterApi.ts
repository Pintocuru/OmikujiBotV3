// src/manager/services/commentFilterApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  SetCommentFilterRulesResponseSchema,
  type CommentFilterRuleType,
  type SetCommentFilterRulesResponseType,
} from '@/types/api'
import { BaseApiClient } from './baseApiClient'

/**
 * コメントフィルタールールの API
 * 商品側の画面 (console など) が、開いている間だけルールを有効化する。
 * 有効期間はサーバーが決めるので、expiresAt より前に送り直す (ハートビート)。
 * 空のルールを送ると解除する。送り直しを止めれば失効する。
 */
class CommentFilterApiService extends BaseApiClient {
  async setRules(owner: string, rules: CommentFilterRuleType[]): Promise<SetCommentFilterRulesResponseType> {
    const response = await this.post(API_ACTION.setCommentFilterRules.action, { owner, rules })
    this.validateResponse(response, API_ACTION.setCommentFilterRules.action)

    return SetCommentFilterRulesResponseSchema.parse(response.data)
  }
}

export const commentFilterApi = new CommentFilterApiService()
