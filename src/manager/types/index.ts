// src/manager/types/index.ts
import type { Ref } from 'vue'
import type { MetaDataType } from '@/types/core/MetaDataSchema'
import type { PresetRequirements } from '@/common/buildValidation/collectRequirements'
import type { PresetScope } from '@server/api/actions'

/**
 * DataManagerType ステータス
 */
export interface DataManagerType {
  // ファイル関連
  saveFileName: Ref<string> // 読み込み中 (上書き保存の対象) のファイル名。空なら対象なし
  saveScope: Ref<PresetScope> // saveFileName がある置き場 (本家 / Product)
  availableFiles: Ref<FileItem[]>
  productFiles: Ref<FileItem[]> // Product プリセット (本家の availableFiles とは別)

  // 一覧の並び替え・フォルダ開閉
  sortMode: Ref<FileSortMode>
  openFolders: Ref<Set<string>>
  searchQuery: Ref<string>

  // ローディング状態
  isExpressMode: Ref<boolean>
  isSaving: Ref<boolean>
  isLoading: Ref<boolean>
  isLoadingFileList: Ref<boolean>

  // 接続状態
  isServerConnected: Ref<boolean>

  // 個別のファイル削除状態を管理
  isDeletingFileMap: Map<string, boolean>
}

/**
 * jsonファイル
 */
export interface FileItem {
  name: string // "category/file.json" （APIからの値）
  displayName: string // "file" （表示用。拡張子なし）
  folder: string | null // "category" or null
  modified: string
  meta?: MetaDataType // description / version / dataVersion の表示用
  requirements?: PresetRequirements // 使っている機能。判定できないものは undefined (「なし」ではない)
}

/**
 * ファイル一覧の並び替え
 * name: 名前（A→Z）/ modified: 更新日時（新しい順）/ history: 履歴（新しい順・フォルダ区分なし）
 */
export type FileSortMode = 'name' | 'modified' | 'history'

/**
 * 一覧の表示ブロック（ルート直下ファイルの塊 or フォルダ）
 */
export type FileBlock =
  { type: 'files'; key: string; files: FileItem[] } | { type: 'folder'; key: string; folder: string; files: FileItem[] }

/**
 * dataVersion の状態: current=対応 / ver3=旧Ver3(マイグレーション対象) / ver2=旧Ver2(マイグレーション対象) / unsupported=未対応の新形式
 */
export type DataVersionStatus = 'current' | 'ver3' | 'ver2' | 'unsupported'
