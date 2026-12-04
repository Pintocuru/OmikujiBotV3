// src/manager/services/userStatsApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  AddManualUserResponseSchema,
  AddManualUserResponseType,
  SeedMockUsersResponseSchema,
  SeedMockUsersResponseType,
  UserStatsRecord,
  UserListResponseSchema,
  UserListResponseType,
  UserStatsLoadResponseSchema,
  UserStatsLoadResponseType,
  UserStatsUpdateResponseSchema,
  UserStatsUpdateResponseType,
  UserStatsUpdateType,
  UserStatsResetScopeType,
  TeamScoreUpdateType,
  TeamScoresUpdateResponseSchema,
  TeamScoresUpdateResponseType,
  SaveScoreRecordRequestType,
  SaveScoreRecordResponseSchema,
  SaveScoreRecordResponseType,
} from '@/types/api'
import { BaseApiClient } from './baseApiClient'

/**
 * ブラウザから OBS の表示を変更するための、ユーザー統計の操作 API
 * - 手動操作: updateUserStats / resetUserStats
 * - Generator: loadUserStats の差分取得と grantUserAwards による称号・バッジ付与
 * - score の addScore と Patch の置換操作は LiveConsole 専用。Generator は grantUserAwards のみ使用する
 */
class UserStatsApiService extends BaseApiClient {
  /**
   * 操作結果を取得 (since 以降に変更されたものだけ。isFull のときは全件)
   */
  async loadUserStats(since?: number): Promise<UserStatsLoadResponseType> {
    const response = await this.get(API_ACTION.loadUserStats.action, { since })
    this.validateResponse(response, 'ユーザー統計の取得に失敗しました')

    return UserStatsLoadResponseSchema.parse(response.data)
  }

  /**
   * ユーザーリストを取得 (コメント由来 + 手動追加 + 操作結果)
   */
  async loadUsers(): Promise<UserListResponseType> {
    const response = await this.get(API_ACTION.loadUsers.action)
    this.validateResponse(response, 'ユーザーリストの取得に失敗しました')

    return UserListResponseSchema.parse(response.data)
  }

  /**
   * コメントしないユーザー (ROM 勢など) を手動で追加
   */
  async addManualUser(userName: string): Promise<AddManualUserResponseType> {
    const response = await this.post(API_ACTION.addManualUser.action, { userName })
    this.validateResponse(response, 'ユーザーの追加に失敗しました')

    return AddManualUserResponseSchema.parse(response.data)
  }

  /**
   * 手動で追加したユーザーを削除
   */
  async removeManualUser(userId: string): Promise<void> {
    const response = await this.post(API_ACTION.removeManualUser.action, { userId })
    this.validateResponse(response, 'ユーザーの削除に失敗しました')
  }

  /**
   * コメント由来のユーザーリストを空にする (手動の操作結果と手動ユーザーは残る)
   */
  async resetUsers(): Promise<void> {
    const response = await this.post(API_ACTION.resetUsers.action, {})
    this.validateResponse(response, 'ユーザーリストのリセットに失敗しました')
  }

  /**
   * ダミーのユーザーを、コメント由来のユーザーとして追加 (開発サーバー専用。プラグインでは使えない)
   */
  async seedMockUsers(users: UserStatsRecord[]): Promise<SeedMockUsersResponseType> {
    const response = await this.post(API_ACTION.seedMockUsers.action, { users })
    this.validateResponse(response, 'テスト用ユーザーの追加に失敗しました')

    return SeedMockUsersResponseSchema.parse(response.data)
  }

  /**
   * ユーザー統計を更新 (1回で最大200ユーザー)
   * LiveConsole の手動操作だけから呼ぶ (UI・ゲーム・Generator からは呼ばない)
   */
  async updateUserStats(updates: UserStatsUpdateType[]): Promise<UserStatsUpdateResponseType> {
    const response = await this.post(API_ACTION.updateUserStats.action, { updates })
    this.validateResponse(response, 'ユーザー統計の更新に失敗しました')

    return UserStatsUpdateResponseSchema.parse(response.data)
  }

  /**
   * チーム自体の得点 (ユーザーに依らない) を更新する (LiveConsole の手動操作専用)
   */
  async updateTeamScores(updates: TeamScoreUpdateType[]): Promise<TeamScoresUpdateResponseType> {
    const response = await this.post(API_ACTION.updateTeamScores.action, { updates })
    this.validateResponse(response, 'チームの得点の更新に失敗しました')

    return TeamScoresUpdateResponseSchema.parse(response.data)
  }

  /**
   * Generator のエンジン／スクリプトから称号・バッジを付与する。
   * score や badges の置換は受け付けず、バッジはサーバー側で和集合にする。
   */
  async grantUserAwards(
    updates: Array<{ userId: string; title?: string; badges?: Array<{ url: string; label: string }> }>
  ): Promise<UserStatsUpdateResponseType> {
    const response = await this.post(API_ACTION.updateUserStats.action, {
      updates: updates.map(({ userId, title, badges }) => ({
        userId,
        ...(title !== undefined ? { set: { title } } : {}),
        ...(badges?.length ? { addBadges: badges } : {}),
      })),
    })
    this.validateResponse(response, '称号・バッジの付与に失敗しました')
    return UserStatsUpdateResponseSchema.parse(response.data)
  }

  /** 記録を保存し、成功した場合に得点だけをリセットする */
  async saveScoreRecord(input: SaveScoreRecordRequestType): Promise<SaveScoreRecordResponseType> {
    const response = await this.post(API_ACTION.saveScoreRecord.action, input)
    this.validateResponse(response, '得点・チームの記録に失敗しました')
    return SaveScoreRecordResponseSchema.parse(response.data)
  }

  /**
   * 操作結果を指定範囲でリセットする (LiveConsole の手動操作専用)
   */
  async resetUserStats(scope: UserStatsResetScopeType): Promise<void> {
    const response = await this.post(API_ACTION.resetUserStats.action, { scope })
    this.validateResponse(response, 'ユーザー統計のリセットに失敗しました')
  }
}

export const userStatsApi = new UserStatsApiService()
