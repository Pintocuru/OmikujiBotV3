// src/manager/stores/useApiCore.ts
import { DataManagerType } from '@/manager/types'
import { dialog } from '@/common/Dialog/dialogState'
import { ApiError, ConnectionError } from '@/manager/services/baseApiClient'
import i18n from '@/i18n/editorI18n'
import type { PresetScope } from '@server/api/actions'

const t = (key: string) => i18n.global.t(key)

/** ローディング表示に使えるキー (真偽値の ref だけ) */
export type LoadingKey = 'isSaving' | 'isLoading' | 'isLoadingFileList'

export type AsyncActionHandler = <T>(
  action: () => Promise<T>,
  loadingKey: LoadingKey,
  scope?: PresetScope
) => Promise<T | null>

/**
 * API エラーを画面に出す。
 * 接続断 (ConnectionError) のときだけ「未接続」にする。ただし Product (開発用) の失敗は、本家の接続状態に影響させない
 */
export function reportApiError(
  state: Pick<DataManagerType, 'isServerConnected'>,
  error: unknown,
  scope: PresetScope = 'data'
): void {
  const err = error instanceof Error ? error : new Error(String(error))

  if (err instanceof ConnectionError) {
    if (scope === 'data') state.isServerConnected.value = false
    void dialog.alert({
      tone: 'error',
      title: t('manager.messages.connectionError'),
      text: `${err.message}\n${t('manager.messages.connectionCheck')}`,
    })
    return
  }

  // サーバーが返したエラーの内容があれば添える
  const text = err instanceof ApiError && err.serverMessage ? `${err.message}\n${err.serverMessage}` : err.message
  void dialog.alert({ tone: 'error', title: t('manager.messages.error'), text })
}

export function useApiCore(state: DataManagerType) {
  // 同じ種類の処理が重なっても、全部終わるまでローディングを残す
  const pendingCounts: Record<LoadingKey, number> = { isSaving: 0, isLoading: 0, isLoadingFileList: 0 }

  // 非同期アクションのラッパー
  const handleAsyncAction = async <T>(
    action: () => Promise<T>,
    loadingKey: LoadingKey,
    scope: PresetScope = 'data'
  ): Promise<T | null> => {
    const target = state[loadingKey]

    pendingCounts[loadingKey]++
    target.value = true
    try {
      return await action()
    } catch (error) {
      reportApiError(state, error, scope)
      return null
    } finally {
      pendingCounts[loadingKey]--
      target.value = pendingCounts[loadingKey] > 0
    }
  }

  return {
    handleAsyncAction,
  }
}
