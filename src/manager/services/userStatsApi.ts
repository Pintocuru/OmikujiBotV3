// src/manager/services/userStatsApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  AddManualUserResponseSchema,
  AddManualUserResponseType,
  DeclareWinnerRequestType,
  DeclareWinnerResponseSchema,
  DeclareWinnerResponseType,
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
  UserStatsResetTargetType,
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
 * - LiveConsole の手動操作: updateUserStats / resetUserStats など
 * - Generator: loadUserStats の差分取得と、エンジン／スクリプト層からの updateUserStats (称号は set.title、バッジは addBadges)
 * - resetUserStats は LiveConsole の手動操作専用 (development/conventions/obs-server-access.md)
 */
class UserStatsApiService extends BaseApiClient {
  /**
   * 操作結果を取得 (since 以降に変更されたものだけ。isFull のときは全件)
   */
  async loadUserStats(since?: number): Promise<UserStatsLoadResponseType> {
    const response = await this.get(API_ACTION.loadUserStats.action, { since })
    this.validateResponse(response, API_ACTION.loadUserStats.action)

    return UserStatsLoadResponseSchema.parse(response.data)
  }

  /**
   * ユーザーリストを取得 (コメント由来 + 手動追加 + 操作結果)
   */
  async loadUsers(): Promise<UserListResponseType> {
    const response = await this.get(API_ACTION.loadUsers.action)
    this.validateResponse(response, API_ACTION.loadUsers.action)

    return UserListResponseSchema.parse(response.data)
  }

  /**
   * 優勝を宣言・切り替え・解除する (配信者の手動操作)
   * - team / userId のどちらかを送る (null はその項目の解除)
   * - 同じ宣言の再送では、サーバーは revision を進めない
   */
  async declareWinner(request: DeclareWinnerRequestType): Promise<DeclareWinnerResponseType> {
    const response = await this.post(API_ACTION.declareWinner.action, request)
    this.validateResponse(response, API_ACTION.declareWinner.action)

    return DeclareWinnerResponseSchema.parse(response.data)
  }

  /**
   * コメントしないユーザー (ROM 勢など) を手動で追加
   */
  async addManualUser(userName: string): Promise<AddManualUserResponseType> {
    const response = await this.post(API_ACTION.addManualUser.action, { userName })
    this.validateResponse(response, API_ACTION.addManualUser.action)

    return AddManualUserResponseSchema.parse(response.data)
  }

  /**
   * 手動で追加したユーザーを削除
   */
  async removeManualUser(userId: string): Promise<void> {
    const response = await this.post(API_ACTION.removeManualUser.action, { userId })
    this.validateResponse(response, API_ACTION.removeManualUser.action)
  }

  /**
   * コメント由来のユーザーリストを空にする (手動の操作結果と手動ユーザーは残る)
   */
  async resetUsers(): Promise<void> {
    const response = await this.post(API_ACTION.resetUsers.action, {})
    this.validateResponse(response, API_ACTION.resetUsers.action)
  }

  /**
   * ダミーのユーザーを、コメント由来のユーザーとして追加 (開発サーバー専用。プラグインでは使えない)
   */
  async seedMockUsers(users: UserStatsRecord[]): Promise<SeedMockUsersResponseType> {
    const response = await this.post(API_ACTION.seedMockUsers.action, { users })
    this.validateResponse(response, API_ACTION.seedMockUsers.action)

    return SeedMockUsersResponseSchema.parse(response.data)
  }

  /**
   * ユーザー統計を更新 (1回で最大200ユーザー)
   * LiveConsole の手動操作と、Generator のエンジン／スクリプト層から呼ぶ (UI・表示専任の層からは呼ばない)。
   * Generator から呼ぶ場合は、サーバー不在・通信失敗の例外を呼び出し側で捕捉し、表示・処理を止めない
   */
  async updateUserStats(updates: UserStatsUpdateType[]): Promise<UserStatsUpdateResponseType> {
    const response = await this.post(API_ACTION.updateUserStats.action, { updates })
    this.validateResponse(response, API_ACTION.updateUserStats.action)

    return UserStatsUpdateResponseSchema.parse(response.data)
  }

  /**
   * チーム自体の得点 (ユーザーに依らない) を更新する (LiveConsole の手動操作専用)
   */
  async updateTeamScores(updates: TeamScoreUpdateType[]): Promise<TeamScoresUpdateResponseType> {
    const response = await this.post(API_ACTION.updateTeamScores.action, { updates })
    this.validateResponse(response, API_ACTION.updateTeamScores.action)

    return TeamScoresUpdateResponseSchema.parse(response.data)
  }

  /** 記録を保存し、成功した場合に得点だけをリセットする */
  async saveScoreRecord(input: SaveScoreRecordRequestType): Promise<SaveScoreRecordResponseType> {
    const response = await this.post(API_ACTION.saveScoreRecord.action, input)
    this.validateResponse(response, API_ACTION.saveScoreRecord.action)
    return SaveScoreRecordResponseSchema.parse(response.data)
  }

  /**
   * 操作結果の指定項目をリセットする (LiveConsole の手動操作専用)
   */
  async resetUserStats(targets: UserStatsResetTargetType[]): Promise<void> {
    const response = await this.post(API_ACTION.resetUserStats.action, { targets })
    this.validateResponse(response, API_ACTION.resetUserStats.action)
  }
}

export const userStatsApi = new UserStatsApiService()
