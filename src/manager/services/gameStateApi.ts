// src/manager/services/gameStateApi.ts
import { API_ACTION } from '@server/api/actions'
import {
  GameDisplayType,
  GameLogAppendResponseSchema,
  GameLogAppendResponseType,
  GameLogsAppendResponseSchema,
  GameLogsAppendResponseType,
  GameLogType,
  GameStateListItemSchema,
  GameStateListItemType,
  StreamGameFileSchema,
  StreamGameFileType,
} from '@/types/api'
import { createOffAirStreamId } from '@/common/StreamId'
import { BaseApiClient } from './baseApiClient'

/**
 * 旧プラグイン (beta17 以前) 互換のための streamId
 * 旧プラグインは append-game-log(s) のリクエストに streamId が必須で、無いと 400 になる。
 * 新しいサーバーは送られてきた streamId を捨てて自分で振り分けるので、送っても記録先は変わらない。
 * 旧プラグインではこの値のファイル (その日の配信外ファイル) に記録される
 */
const compatStreamId = () => createOffAirStreamId()

/**
 * 配信ごとのゲームステート (server/data/streams/<streamId>.json) の API
 */
class GameStateApiService extends BaseApiClient {
  /**
   * 保存済みの配信一覧 (更新日時の新しい順)
   */
  async listGameStates(): Promise<GameStateListItemType[]> {
    const response = await this.get<unknown[]>(API_ACTION.listGameStates.action)
    this.validateResponse(response, API_ACTION.listGameStates.action)

    return response.data.map((item) => GameStateListItemSchema.parse(item))
  }

  /**
   * 1配信ぶんを取得 (存在しない場合は null)
   * eventKey を指定すると、その eventKey の GameState だけが states に入る
   */
  async loadGameState(streamId: string, eventKey?: string): Promise<StreamGameFileType | null> {
    const response = await this.get(API_ACTION.loadGameState.action, { streamId, eventKey })
    if (response.code === 404) return null
    this.validateResponse(response, API_ACTION.loadGameState.action)

    return StreamGameFileSchema.parse(response.data)
  }

  /**
   * ログを1件追記 (記録先の配信ID はサーバが決める。統計はサーバ側で更新。同じ log.id は無視され、appended が false になる)
   * profileImage は、ユーザーのアイコンとして保存される (http(s) の URL のみ。それ以外はサーバが無視)
   * display (eventKey の表示名・見出し) を渡すと、保存済みのものを上書きする
   */
  async appendGameLog(
    eventKey: string,
    log: GameLogType,
    profileImage?: string,
    display?: GameDisplayType
  ): Promise<GameLogAppendResponseType> {
    const response = await this.post(API_ACTION.appendGameLog.action, {
      streamId: compatStreamId(),
      eventKey,
      log,
      ...(profileImage ? { profileImage } : {}),
      ...(display ? { display } : {}),
    })
    this.validateResponse(response, API_ACTION.appendGameLog.action)

    return GameLogAppendResponseSchema.parse(response.data)
  }

  /**
   * 同じ eventKey のログを、まとめて追記 (1回の書き込み。同じ log.id は無視するので、失敗したら同じ内容で再送してよい)
   */
  async appendGameLogs(
    eventKey: string,
    logs: GameLogType[],
    display?: GameDisplayType
  ): Promise<GameLogsAppendResponseType> {
    const response = await this.post(API_ACTION.appendGameLogs.action, {
      streamId: compatStreamId(),
      eventKey,
      logs,
      ...(display ? { display } : {}),
    })
    this.validateResponse(response, API_ACTION.appendGameLogs.action)

    return GameLogsAppendResponseSchema.parse(response.data)
  }

  /**
   * 1配信ぶんを削除
   */
  async deleteGameState(streamId: string): Promise<void> {
    const response = await this.post(API_ACTION.deleteGameState.action, { streamId })
    this.validateResponse(response, API_ACTION.deleteGameState.action)
  }
}

export const gameStateApi = new GameStateApiService()
