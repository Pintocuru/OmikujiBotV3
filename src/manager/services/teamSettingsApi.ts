// src/manager/services/teamSettingsApi.ts
import { API_ACTION } from '@server/api/actions'
import { TeamSettingsResponseSchema, TeamSettingsResponseType, TeamSettingsType } from '@/types/api'
import { BaseApiClient } from './baseApiClient'

class TeamSettingsApiService extends BaseApiClient {
  async loadTeamSettings(): Promise<TeamSettingsResponseType> {
    const response = await this.get(API_ACTION.loadTeamSettings.action)
    this.validateResponse(response, API_ACTION.loadTeamSettings.action)
    return TeamSettingsResponseSchema.parse(response.data)
  }

  async saveTeamSettings(settings: TeamSettingsType): Promise<void> {
    const response = await this.post(API_ACTION.saveTeamSettings.action, settings)
    this.validateResponse(response, API_ACTION.saveTeamSettings.action)
  }
}

export const teamSettingsApi = new TeamSettingsApiService()
