// src/manager/services/configApi.ts
import { FileItem } from '@/manager/types'
import type { MetaDataType } from '@/types/core/MetaDataSchema'
import type { PresetRequirements } from '@/common/buildValidation/collectRequirements'
import { API_ACTION, type PresetScope } from '@server/api/actions'
import { BaseApiClient, isExpressMode } from './baseApiClient'
import { ensureJsonExtension, toFileItem } from './apiServiceUtils'

/**
 * 置き場 (scope) をリクエストに足す。本家 (data) は何も足さない
 * Product は開発サーバー (Express) だけ。scope を知らない古いプラグインに送ると、本家のファイルを対象に処理されてしまうため
 */
const scopeParams = (scope: PresetScope): { scope?: PresetScope } => {
  if (scope === 'data') return {}
  if (!isExpressMode.value) throw new Error('Product プリセットは開発サーバー (Express) でだけ使えます')
  return { scope }
}

/**
 * 設定ファイル関連のAPI (scope: 'data' = 本家の presets / 'product' = Product repo のプリセット)
 */
class ConfigApiService extends BaseApiClient {
  /**
   * ファイル一覧を取得
   */
  async getFileList(scope: PresetScope = 'data'): Promise<FileItem[]> {
    const response = await this.get<
      { name: string; modified: string; meta?: MetaDataType; requirements?: PresetRequirements }[]
    >(API_ACTION.listPresetFiles.action, scopeParams(scope))
    this.validateResponse(response, API_ACTION.listPresetFiles.action)

    return response.data.map(toFileItem)
  }

  /**
   * 設定ファイルを取得
   */
  async loadConfig(fileName: string, scope: PresetScope = 'data'): Promise<any> {
    const finalFileName = ensureJsonExtension(fileName)

    const response = await this.get(API_ACTION.loadPresetFile.action, {
      fileName: finalFileName,
      ...scopeParams(scope),
    })
    if (response.code === 404) {
      throw new Error('設定ファイルが見つかりませんでした (404)')
    }
    this.validateResponse(response, API_ACTION.loadPresetFile.action)

    return response.data
  }

  /**
   * ファイル移動
   */
  async moveConfig(fromName: string, toName: string, scope: PresetScope = 'data'): Promise<void> {
    const response = await this.post(API_ACTION.movePresetFile.action, { fromName, toName, ...scopeParams(scope) })
    this.validateResponse(response, API_ACTION.movePresetFile.action)
  }

  /**
   * 設定ファイルを保存
   */
  async saveConfig(fileName: string, configData: string, scope: PresetScope = 'data'): Promise<string> {
    const finalFileName = ensureJsonExtension(fileName)

    const response = await this.post(API_ACTION.savePresetFile.action, {
      fileName: finalFileName,
      data: configData,
      ...scopeParams(scope),
    })

    this.validateResponse(response, API_ACTION.savePresetFile.action)

    return finalFileName
  }

  /**
   * 設定ファイルを削除
   */
  async deleteConfig(fileName: string, scope: PresetScope = 'data'): Promise<void> {
    const response = await this.post(API_ACTION.deletePresetFile.action, {
      fileName: ensureJsonExtension(fileName),
      ...scopeParams(scope),
    })
    this.validateResponse(response, API_ACTION.deletePresetFile.action)
  }
}

export const configApi = new ConfigApiService()
