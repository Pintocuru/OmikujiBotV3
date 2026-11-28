// src/manager/stores/useApiFileActions.ts
import { DataManagerType } from '@/manager/types'
import { AsyncActionHandler } from './useApiCore'
import { configApi } from '@/manager/services/configApi'
import { ensureJsonExtension, generateCopyName, isValidPresetName } from '@/manager/services/apiServiceUtils'
import { dialog } from '@/common/Dialog/dialogState'
import { notify } from '@/common/Notice/notify'
import i18n from '@/i18n/editorI18n'

const t = (key: string, named?: Record<string, unknown>) => (named ? i18n.global.t(key, named) : i18n.global.t(key))

export function useFileActions(state: DataManagerType, handleAsyncAction: AsyncActionHandler) {
  // ファイル一覧取得
  const fetchFileList = async () => {
    return await handleAsyncAction(async () => {
      const files = await configApi.getFileList()
      state.availableFiles.value = files
      state.isServerConnected.value = true
      return files
    }, 'isLoadingFileList')
  }

  // Product プリセット一覧 (本家の接続状態には影響させない)
  const fetchProductFileList = async () => {
    try {
      state.productFiles.value = await configApi.getProductPresetList()
    } catch (error) {
      console.warn('Product preset list error:', error)
      state.productFiles.value = []
    }
  }

  // ファイル複製
  const duplicateFile = async (fileName: string) => {
    return await handleAsyncAction(async () => {
      const configData = await configApi.loadConfig(fileName)
      // 既存のファイルを上書きしないよう、重ならない名前にする
      const duplicateName = generateCopyName(
        fileName,
        state.availableFiles.value.map((f) => f.name)
      )

      await configApi.saveConfig(duplicateName, JSON.stringify(configData))
      await fetchFileList()

      // 成功トースト
      const displayName = fileName.split('/').pop()!.replace('.json', '')
      notify.success(t('manager.messages.fileDuplicated', { name: displayName }))
      state.isServerConnected.value = true
      return null
    }, 'isSaving')
  }

  // ファイルを別フォルダへ移動
  const moveFile = async (fromName: string, toFolder: string) => {
    const fileName = fromName.split('/').pop()! // "file.json"
    const toName = toFolder ? `${toFolder}/${fileName}` : fileName

    if (fromName === toName) return

    return await handleAsyncAction(async () => {
      await configApi.moveConfig(fromName, toName)
      await fetchFileList()

      // 成功トースト
      const destination = toFolder ? `"${toFolder}"` : 'ルート'
      notify.success(t('manager.messages.fileMoved', { name: fromName.replace('.json', ''), destination }))
    }, 'isLoading')
  }

  // ファイル名変更
  const renameFile = async (oldFileName: string, newFileName: string) => {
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
    if (state.availableFiles.value.some((f) => f.name.toLowerCase() === finalKey)) {
      notify.error(t('manager.messages.duplicateName'), { text: newName })
      return null
    }

    return await handleAsyncAction(async () => {
      // データ読み込み → 新しい名前で保存 → 古いファイルを削除
      const configData = await configApi.loadConfig(oldFileName)
      await configApi.saveConfig(finalName, JSON.stringify(configData))
      await configApi.deleteConfig(oldFileName)
      await fetchFileList()

      notify.success(t('manager.messages.fileRenamed', { oldName: oldFileName.replace('.json', ''), newName }))

      state.isServerConnected.value = true
      return null
    }, 'isSaving')
  }

  // ファイル削除（確認ダイアログ）
  const deleteFile = async (fileName: string) => {
    const displayName = fileName.replace('.json', '')

    const confirmed = await dialog.confirmDelete({
      title: t('manager.messages.deleteFileConfirm', { name: displayName }),
    })

    if (!confirmed) return

    state.isDeletingFileMap.set(fileName, true)

    try {
      await configApi.deleteConfig(fileName)

      const index = state.availableFiles.value.findIndex((f: any) => f.name === fileName)
      if (index >= 0) state.availableFiles.value.splice(index, 1)

      notify.success(t('manager.messages.fileDeleted', { name: displayName }))
      state.isServerConnected.value = true
    } catch (error) {
      console.error('API Error:', error)
      state.isServerConnected.value = false

      // エラーダイアログ
      const message = `${(error as Error).message}\n${t('manager.messages.connectionCheck')}`
      void dialog.alert({ tone: 'error', title: '接続エラー', text: message })
    } finally {
      state.isDeletingFileMap.delete(fileName)
    }
  }

  return {
    fetchFileList,
    fetchProductFileList,
    duplicateFile,
    renameFile,
    moveFile,
    deleteFile,
  }
}
