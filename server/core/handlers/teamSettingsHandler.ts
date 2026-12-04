// server/core/handlers/teamSettingsHandler.ts
// UsersConsole のチーム設定 (チーム数・チーム名) を server/data/teamSettings.json に保存する。
import { ApiResult } from '@server/types'
import * as fileSystem from '@server/core/services/fileSystemService'
import { FILE_NAME } from '@server/core/constants'
import { ok, guard, badRequest } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { withLock } from '@server/core/utils/mutex'
import {
  SaveTeamSettingsRequestSchema,
  TeamSettingsSchema,
} from '@/types/api'

const DEFAULT_SETTINGS = { teamCount: 8 as const, teamNames: {} }

async function readSettings() {
  try {
    return TeamSettingsSchema.parse(await fileSystem.loadFile('data', FILE_NAME.teamSettings))
  } catch (error: any) {
    if (error?.code === 'ENOENT') return DEFAULT_SETTINGS
    throw error
  }
}

/** チーム設定を取得。未保存の場合は既定値を返す */
export async function loadTeamSettings(): Promise<ApiResult> {
  return withLock('team-settings', () =>
    guard('Load team settings', 'Failed to load team settings', async () => ok(await readSettings()))
  )
}

/** チーム設定を全件保存 */
export async function saveTeamSettings(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SaveTeamSettingsRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return withLock('team-settings', () =>
    guard('Save team settings', 'Failed to save team settings', async () => {
      await fileSystem.saveFile('data', FILE_NAME.teamSettings, JSON.stringify(parsed.data))
      console.info('💾 Saved team settings')
      return ok({ saved: true })
    })
  )
}
