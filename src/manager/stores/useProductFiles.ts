// src/manager/stores/useProductFiles.ts
import type { DataManagerType } from '@/manager/types'
import { configApi } from '@/manager/services/configApi'

/**
 * Product プリセット一覧を取り直す (開発用)
 * 本家の接続状態・ローディング表示には影響させず、失敗したら空にするだけ
 */
export async function refreshProductFiles(state: Pick<DataManagerType, 'productFiles'>) {
  try {
    state.productFiles.value = await configApi.getFileList('product')
  } catch (error) {
    console.warn('Product preset list error:', error)
    state.productFiles.value = []
  }
  return state.productFiles.value
}
