// src/manager/stores/useManagerGetters.ts
import { computed } from 'vue'
import { DataManagerType, FileBlock, FileItem } from '@/manager/types'
import { scopedKey } from '@/manager/services/apiServiceUtils'
import type { PresetScope } from '@server/api/actions'

export function useManagerGetters(state: DataManagerType) {
  // 検索で絞り込む(全フォルダ対象。ファイル名 / meta.name / meta.description、大小無視の部分一致)
  const filterFiles = (files: FileItem[]) => {
    const q = state.searchQuery.value.trim().toLowerCase()
    if (!q) return files
    return files.filter((f) =>
      [f.displayName, f.meta?.name, f.meta?.description].some((text) => text?.toLowerCase().includes(q))
    )
  }

  // フォルダ名一覧
  const collectFolderNames = (files: FileItem[]) => {
    const names = new Set<string>()
    for (const file of files) {
      if (file.folder !== null) names.add(file.folder)
    }
    return [...names]
  }

  // 並び替え済みの表示ブロック（ルート直下ファイルの塊 / フォルダ）
  const buildFileBlocks = (allFiles: FileItem[]): FileBlock[] => {
    const filtered = filterFiles(allFiles)
    const mode = state.sortMode.value
    const byName = (a: string, b: string) => a.localeCompare(b, 'ja', { numeric: true })
    const time = (f: FileItem) => new Date(f.modified).getTime() || 0
    const byModifiedDesc = (a: FileItem, b: FileItem) => time(b) - time(a) || byName(a.displayName, b.displayName)
    const sortFiles = (files: FileItem[]) =>
      [...files].sort(mode === 'name' ? (a, b) => byName(a.displayName, b.displayName) : byModifiedDesc)

    // 履歴: フォルダ区分なしで更新日時の新しい順
    if (mode === 'history') {
      const files = [...filtered].sort(byModifiedDesc)
      return files.length > 0 ? [{ type: 'files', key: 'history', files }] : []
    }

    // ルート直下 / フォルダごとに分ける
    const rootFiles: FileItem[] = []
    const groups = new Map<string, FileItem[]>()
    for (const file of filtered) {
      if (file.folder === null) {
        rootFiles.push(file)
      } else {
        if (!groups.has(file.folder)) groups.set(file.folder, [])
        groups.get(file.folder)!.push(file)
      }
    }

    // フォルダの並び替え（更新日時順はフォルダ内の最新ファイルで比較）
    const folders = [...groups.entries()]
      .map(([folder, files]) => ({ folder, files: sortFiles(files), latest: Math.max(...files.map(time)) }))
      .sort((a, b) =>
        mode === 'name' ? byName(a.folder, b.folder) : b.latest - a.latest || byName(a.folder, b.folder)
      )

    // フォルダを上、ルート直下のファイルを下に並べる
    const blocks: FileBlock[] = folders.map((f) => ({
      type: 'folder',
      key: `folder:${f.folder}`,
      folder: f.folder,
      files: f.files,
    }))
    if (rootFiles.length > 0) blocks.push({ type: 'files', key: 'root', files: sortFiles(rootFiles) })
    return blocks
  }

  // 本家の一覧
  const filteredFiles = computed(() => filterFiles(state.availableFiles.value))
  const folderNames = computed(() => collectFolderNames(state.availableFiles.value))
  const fileBlocks = computed(() => buildFileBlocks(state.availableFiles.value))

  // Product の一覧 (開発用)
  const productFolderNames = computed(() => collectFolderNames(state.productFiles.value))
  const productFileBlocks = computed(() => buildFileBlocks(state.productFiles.value))

  // 全フォルダの開閉キー (全展開ボタン用。Product は scopedKey で本家と区別する)
  const folderKeys = computed(() => [
    ...folderNames.value,
    ...productFolderNames.value.map((folder) => scopedKey(folder, 'product')),
  ])

  // 特定ファイルの削除中状態
  const isDeletingFile = computed(() => (fileName: string, scope: PresetScope = 'data') => {
    return state.isDeletingFileMap.get(scopedKey(fileName, scope)) || false
  })

  // 統合ローディング状態
  const isAnyLoading = computed(() => {
    return state.isSaving.value || state.isLoading.value || state.isLoadingFileList.value
  })

  return {
    filteredFiles,
    folderNames,
    fileBlocks,
    productFolderNames,
    productFileBlocks,
    folderKeys,
    isDeletingFile,
    isAnyLoading,
  }
}
