// server/core/handlers/productPresetHandler.ts
// Product repo のプリセット (読み取り専用。保存・削除・移動・改名はここに作らないこと)
import { ApiResult } from '@server/types'
import * as fileSystem from '@server/core/services/fileSystemService'
import { validateFileName } from '@server/core/utils/validation'
import { ok, badRequest, guard } from '@server/core/utils/result'
import { DIR_NAME } from '@server/core/constants'

/**
 * Product プリセットの一覧を取得
 */
export async function listProductPresets(): Promise<ApiResult> {
  return guard('List product presets', 'Failed to list product presets', async () => {
    const files = await fileSystem.getFileList(DIR_NAME.productPresets, { readOnly: true })
    return ok(files)
  })
}

/**
 * Product プリセットを読み込み
 */
export async function loadProductPreset(fileName: string): Promise<ApiResult> {
  if (!fileName) return badRequest('fileName is required')
  if (!validateFileName(fileName)) return badRequest('Invalid file name')

  return guard(
    'Load product preset',
    'Failed to load product preset',
    async () => ok(await fileSystem.loadFile(DIR_NAME.productPresets, fileName)),
    { notFound: 'File not found' }
  )
}
