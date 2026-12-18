// src/manager/stores/useApiFileActions.ts
import { DataManagerType } from '@/manager/types'
import { AsyncActionHandler, reportApiError } from './useApiCore'
import { configApi } from '@/manager/services/configApi'
import {
  ensureJsonExtension,
  filesOf,
  generateCopyName,
  isValidPresetName,
  scopedKey,
} from '@/manager/services/apiServiceUtils'
import { refreshProductFiles } from './useProductFiles'
import type { PresetScope } from '@server/api/actions'
import { dialog } from '@/common/Dialog/dialogState'
import { notify } from '@/common/Notice/notify'
import i18n from '@/i18n/editorI18n'

const t = (key: string, named?: Record<string, unknown>) => (named ? i18n.global.t(key, named) : i18n.global.t(key))

export function useFileActions(state: DataManagerType, handleAsyncAction: AsyncActionHandler) {
  // 接続できたことを記録する (Product は、本家の接続状態に影響させない)
  const markConnected = (scope: PresetScope) => {
    if (scope === 'data') state.isServerConnected.value = true
  }

  // ファイル一覧取得 (Product は、本家の接続状態・ローディング表示に影響させない)
  const fetchFileList = async (scope: PresetScope = 'data') => {
    if (scope === 'product') return await refreshProductFiles(state)

    return await handleAsyncAction(async () => {
      const files = await configApi.getFileList()
      state.availableFiles.value = files
      state.isServerConnected.value = true
      return files
    }, 'isLoadingFileList')
  }

  // ファイル複製
  const duplicateFile = async (fileName: string, scope: PresetScope = 'data') => {
    return await handleAsyncAction(
      async () => {
        const configData = await configApi.loadConfig(fileName, scope)
        // 既存のファイルを上書きしないよう、重ならない名前にする
        const duplicateName = generateCopyName(
          fileName,
          filesOf(state, scope).value.map((f) => f.name)
        )

        await configApi.saveConfig(duplicateName, JSON.stringify(configData), scope)
        await fetchFileList(scope)

        // 成功トースト
        const displayName = fileName.split('/').pop()!.replace('.json', '')
        notify.success(t('manager.messages.fileDuplicated', { name: displayName }))
        markConnected(scope)
        return null
      },
      'isSaving',
      scope
    )
  }

  // ファイルを別フォルダへ移動
  const moveFile = async (fromName: string, toFolder: string, scope: PresetScope = 'data') => {
    const fileName = fromName.split('/').pop()! // "file.json"
    const toName = toFolder ? `${toFolder}/${fileName}` : fileName

    if (fromName === toName) return

    return await handleAsyncAction(
      async () => {
        await configApi.moveConfig(fromName, toName, scope)
        await fetchFileList(scope)

        // 成功トースト
        const destination = toFolder ? `"${toFolder}"` : t('manager.folders.root')
        notify.success(t('manager.messages.fileMoved', { name: fromName.replace('.json', ''), destination }))
      },
      'isLoading',
      scope
    )
  }

  // ファイル名変更
  const renameFile = async (oldFileName: string, newFileName: string, scope: PresetScope = 'data') => {
    const newName = newFileName.trim().replace(/\.json$/, '')
    if (!isValidPresetName(newName)) {
      notify.error(t('manager.messages.cannotUseCharacters'), { text: t('manager.messages.presetNameRule') })
      return null
    }

    // フォルダは全階層を保持する
    const folder = oldFileName.includes('/') ? oldFileName.slice(0, oldFileName.lastIndexOf('/')) : null
    const finalName = ensureJsonExtension(folder ? `${folder}/${newName}` : newName)
    const finalKey = finalName.toLowerCase()

    // 大文字小文字だけの違いは、Windows では同じファイルを指す。保存→旧名の削除で、ファイルごと消えてしまう
    if (oldFileName.toLowerCase() === finalKey) {
      notify.warning(t('manager.messages.caseOnlyRename'))
      return null
    }
    if (filesOf(state, scope).value.some((f) => f.name.toLowerCase() === finalKey)) {
      notify.error(t('manager.messages.duplicateName'), { text: newName })
      return null
    }

    return await handleAsyncAction(
      async () => {
        // データ読み込み → 新しい名前で保存 → 古いファイルを削除
        const configData = await configApi.loadConfig(oldFileName, scope)
        await configApi.saveConfig(finalName, JSON.stringify(configData), scope)
        await configApi.deleteConfig(oldFileName, scope)
        await fetchFileList(scope)

        notify.success(t('manager.messages.fileRenamed', { oldName: oldFileName.replace('.json', ''), newName }))

        markConnected(scope)
        return null
      },
      'isSaving',
      scope
    )
  }

  // ファイル削除（確認ダイアログ）
  const deleteFile = async (fileName: string, scope: PresetScope = 'data') => {
    const displayName = fileName.replace('.json', '')

    const confirmed = await dialog.confirmDelete({
      title: t('manager.messages.deleteFileConfirm', { name: displayName }),
    })

    if (!confirmed) return

    const deletingKey = scopedKey(fileName, scope)
    state.isDeletingFileMap.set(deletingKey, true)

    try {
      await configApi.deleteConfig(fileName, scope)

      const files = filesOf(state, scope).value
      const index = files.findIndex((f) => f.name === fileName)
      if (index >= 0) files.splice(index, 1)

      notify.success(t('manager.messages.fileDeleted', { name: displayName }))
      markConnected(scope)
    } catch (error) {
      console.error('API Error:', error)
      reportApiError(state, error, scope)
    } finally {
      state.isDeletingFileMap.delete(deletingKey)
    }
  }

  return {
    fetchFileList,
    duplicateFile,
    renameFile,
    moveFile,
    deleteFile,
  }
}
