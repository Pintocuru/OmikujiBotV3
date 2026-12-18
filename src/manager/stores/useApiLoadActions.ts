// src/manager/stores/useApiLoadActions.ts
import { DataManagerType } from '@/manager/types'
import { AsyncActionHandler } from './useApiCore'
import { configApi } from '@/manager/services/configApi'
import { useNavigationStore } from '@/editor/stores/useNavigationStore'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { notify } from '@/common/Notice/notify'
import i18n from '@/i18n/editorI18n'
const t = (key: string, named?: Record<string, unknown>) => (named ? i18n.global.t(key, named) : i18n.global.t(key))
import { filesOf, getDataVersionStatus } from '@/manager/services/apiServiceUtils'
import type { PresetScope } from '@server/api/actions'
import { DATA_VERSION } from '@/version'
import { confirmDiscardChanges } from '@/editor/helpers/confirmDiscardChanges'

export function useLoadActions(state: DataManagerType, handleAsyncAction: AsyncActionHandler) {
  // 設定読み込み (Product を読み込んだら、以後の上書き保存の対象も Product 側になる)
  const applyConfigFile = async (fileName: string, scope: PresetScope = 'data') => {
    const omikujiStore = useOmikujiStore()
    const navigationStore = useNavigationStore()
    // アプリ未対応の新しい dataVersion は読み込まない(一覧の無効化に頼らない)
    const file = filesOf(state, scope).value.find((f) => f.name === fileName)
    if (file?.meta && getDataVersionStatus(file.meta.dataVersion) === 'unsupported') {
      notify.error(t('manager.messages.unsupportedData'), {
        text: t('manager.messages.unsupportedDataText', {
          fileVersion: file.meta.dataVersion,
          appVersion: DATA_VERSION,
        }),
      })
      return null
    }

    // 実処理は handleAsyncAction に任せる
    return await handleAsyncAction(
      async () => {
        const configData = await configApi.loadConfig(fileName, scope)

        // 読み込めると分かってから、変更があるなら確認する (読めないのに破棄の確認をしない)
        if (!(await confirmDiscardChanges(omikujiStore.hasChanged))) return null

        if (!omikujiStore.loadData(configData)) return null // 読み込み拒否(エラー表示済み)
        navigationStore.showTopPage()
        state.saveFileName.value = fileName
        state.saveScope.value = scope

        if (scope === 'data') state.isServerConnected.value = true

        return configData
      },
      'isLoading',
      scope
    )
  }

  // ファイルデータのみ取得
  const fetchFileData = async (fileName: string, scope: PresetScope = 'data') => {
    return await configApi.loadConfig(fileName, scope)
  }

  return {
    applyConfigFile,
    fetchFileData,
  }
}
