// src/manager/stores/useManagerState.ts
import { ref, reactive, watch } from 'vue'
import { FileItem, FileSortMode } from '@/manager/types'
import type { PresetScope } from '@server/api/actions'
import { isExpressMode } from '@/manager/services/baseApiClient'

const SORT_MODE_STORAGE_KEY = 'manager.sortMode'
const isFileSortMode = (value: string | null): value is FileSortMode =>
  value === 'modified' || value === 'name' || value === 'history'

export function useManagerState() {
  // ファイル関連
  const saveFileName = ref('')
  const saveScope = ref<PresetScope>('data')
  const availableFiles = ref<FileItem[]>([])
  // Product プリセット (開発用。本家の一覧とは混ぜない)
  const productFiles = ref<FileItem[]>([])

  // 一覧の並び替え（前回の選択を復元）
  let initialSortMode: FileSortMode = 'modified'
  try {
    const savedSortMode = localStorage.getItem(SORT_MODE_STORAGE_KEY)
    if (isFileSortMode(savedSortMode)) initialSortMode = savedSortMode
  } catch {
    // localStorage が利用できない環境では既定値を使用
  }
  const sortMode = ref<FileSortMode>(initialSortMode)
  watch(sortMode, (mode) => {
    try {
      localStorage.setItem(SORT_MODE_STORAGE_KEY, mode)
    } catch {
      // localStorage が利用できない環境では保存をスキップ
    }
  })

  // 開いているフォルダ
  const openFolders = ref<Set<string>>(new Set())
  // 検索文字列
  const searchQuery = ref('')

  /**
   * ローディング状態
   */
  const isSaving = ref(false) // 保存中
  const isLoading = ref(false) // 読込中
  const isLoadingFileList = ref(false) // リスト読込中

  // サーバー接続状態
  const isServerConnected = ref(false)

  // 個別ファイル削除状態
  const isDeletingFileMap = reactive(new Map<string, boolean>())

  return {
    saveFileName,
    saveScope,
    availableFiles,
    productFiles,
    sortMode,
    openFolders,
    searchQuery,
    isExpressMode,
    isSaving,
    isLoading,
    isLoadingFileList,
    isServerConnected,
    isDeletingFileMap,
  }
}
