// src/manager/services/teamSettingsApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  TeamSettingsResponseSchema,
  TeamSettingsResponseType,
  TeamSettingsType,
} from '@/types/api'
import { BaseApiClient } from './baseApiClient'

class TeamSettingsApiService extends BaseApiClient {
  async loadTeamSettings(): Promise<TeamSettingsResponseType> {
    const response = await this.get(API_ACTION.loadTeamSettings.action)
    this.validateResponse(response, 'チーム設定の取得に失敗しました')
    return TeamSettingsResponseSchema.parse(response.data)
  }

  async saveTeamSettings(settings: TeamSettingsType): Promise<void> {
    const response = await this.post(API_ACTION.saveTeamSettings.action, settings)
    this.validateResponse(response, 'チーム設定の保存に失敗しました')
  }
}

export const teamSettingsApi = new TeamSettingsApiService()
