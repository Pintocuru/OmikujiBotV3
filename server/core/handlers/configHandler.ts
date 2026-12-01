// server/core/handlers/configHandler.ts
import { ApiResult, RequestContext } from '@server/types'
import * as fileSystem from '@server/core/services/fileSystemService'
import { validateFileName, isValidJson } from '@server/core/utils/validation'
import { ok, fail, badRequest, guard } from '@server/core/utils/result'
import { DIR_NAME, HTTP } from '@server/core/constants'
import { PRESET_SCOPES, type PresetScope } from '@server/api/actions'

const NOT_FOUND_MESSAGE = 'File not found'

type PresetTarget = { ok: true; dir: string; readOnlyList: boolean } | { ok: false; result: ApiResult }

/**
 * scope から置き場を決める (省略なら本家の presets)
 * product は開発サーバー専用。プラグインでは、存在しないアクションと同じ 404 にする
 */
function resolveTarget(scope: unknown, ctx: RequestContext): PresetTarget {
  if (scope === undefined || scope === null || scope === '' || scope === 'data') {
    return { ok: true, dir: DIR_NAME.data, readOnlyList: false }
  }
  if (!PRESET_SCOPES.includes(scope as PresetScope)) return { ok: false, result: badRequest('Invalid scope') }
  if (!ctx.allowMock) return { ok: false, result: fail(HTTP.NOT_FOUND, 'Unknown action') }
  // Product の置き場が無い (サブモジュール未取得) とき、一覧では作らず空にする
  return { ok: true, dir: DIR_NAME.productPresets, readOnlyList: true }
}

/**
 * ファイル一覧を取得
 */
export async function listFiles(scope: unknown, ctx: RequestContext): Promise<ApiResult> {
  const target = resolveTarget(scope, ctx)
  if (!target.ok) return target.result

  return guard('List files', 'Failed to list files', async () => {
    const files = await fileSystem.getFileList(target.dir, {
      readOnly: target.readOnlyList,
      withRequirements: true,
    })
    return ok(files)
  })
}

/**
 * 設定ファイルを読み込み
 */
export async function loadConfig(fileName: string, scope: unknown, ctx: RequestContext): Promise<ApiResult> {
  const target = resolveTarget(scope, ctx)
  if (!target.ok) return target.result
  if (!fileName) return badRequest('fileName is required')
  if (!validateFileName(fileName)) return badRequest('Invalid file name')

  return guard(
    'Load file',
    'Failed to load file',
    async () => {
      const data = await fileSystem.loadFile(target.dir, fileName)
      console.info(`📖 Loaded config file: ${fileName}`)
      return ok(data)
    },
    { notFound: NOT_FOUND_MESSAGE }
  )
}

/**
 * 設定ファイルを移動
 */
export async function moveConfig(
  fromName: string,
  toName: string,
  scope: unknown,
  ctx: RequestContext
): Promise<ApiResult> {
  const target = resolveTarget(scope, ctx)
  if (!target.ok) return target.result
  if (!fromName || !toName) return badRequest('fromName and toName are required')
  if (!validateFileName(fromName) || !validateFileName(toName)) return badRequest('Invalid file name')

  return guard(
    'Move file',
    'Failed to move file',
    async () => {
      await fileSystem.moveFile(target.dir, fromName, toName)
      await removeEmptyParentFolder(target.dir, fromName)

      console.info(`📦 Moved config file: ${fromName} → ${toName}`)
      return ok({ message: 'File moved successfully', fromName, toName })
    },
    { notFound: NOT_FOUND_MESSAGE, conflict: 'A file with the same name already exists' }
  )
}

/**
 * 設定ファイルを保存
 */
export async function saveConfig(
  fileName: string,
  data: string,
  scope: unknown,
  ctx: RequestContext
): Promise<ApiResult> {
  const target = resolveTarget(scope, ctx)
  if (!target.ok) return target.result
  if (!fileName || !data) return badRequest('fileName and data are required')
  if (!validateFileName(fileName)) return badRequest('Invalid file name')
  if (!isValidJson(data)) return badRequest('data must be valid JSON')

  return guard('Save file', 'Failed to save file', async () => {
    await fileSystem.saveFile(target.dir, fileName, data)
    console.info(`💾 Saved config file: ${fileName}`)
    return ok({ message: 'File saved successfully', fileName })
  })
}

/**
 * 設定ファイルを削除
 */
export async function deleteConfig(fileName: string, scope: unknown, ctx: RequestContext): Promise<ApiResult> {
  const target = resolveTarget(scope, ctx)
  if (!target.ok) return target.result
  if (!fileName) return badRequest('fileName is required')
  if (!validateFileName(fileName)) return badRequest('Invalid file name')

  return guard(
    'Delete file',
    'Failed to delete file',
    async () => {
      await fileSystem.deleteFile(target.dir, fileName)
      await removeEmptyParentFolder(target.dir, fileName)

      console.info(`🗑️ Deleted config file: ${fileName}`)
      return ok({ message: 'File deleted successfully', fileName })
    },
    { notFound: NOT_FOUND_MESSAGE }
  )
}

/**
 * ファイルの親フォルダ(1階層目)が空になっていたら削除
 */
async function removeEmptyParentFolder(dir: string, fileName: string): Promise<void> {
  const folder = fileName.includes('/') ? fileName.split('/')[0] : null
  if (folder) {
    await fileSystem.deleteEmptyFolder(dir, folder)
  }
}
