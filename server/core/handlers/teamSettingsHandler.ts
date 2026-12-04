// server/core/handlers/teamSettingsHandler.ts
// UsersConsole のチーム設定 API。
import { ApiResult } from '@server/types'
import { ok, guard, badRequest } from '@server/core/utils/result'
import { parseWith } from '@server/core/utils/schema'
import { SaveTeamSettingsRequestSchema } from '@/types/api'
import * as teamSettingsService from '@server/core/services/teamSettingsService'

/** チーム設定を取得。未保存の場合は既定値を返す */
export async function loadTeamSettings(): Promise<ApiResult> {
  return guard('Load team settings', 'Failed to load team settings', async () =>
    ok(await teamSettingsService.getTeamSettings())
  )
}

/** チーム設定を全件保存 */
export async function saveTeamSettings(body: unknown): Promise<ApiResult> {
  const parsed = parseWith(SaveTeamSettingsRequestSchema, body)
  if (!parsed.ok) return badRequest(parsed.error)

  return guard('Save team settings', 'Failed to save team settings', async () => {
    await teamSettingsService.saveTeamSettings(parsed.data)
    console.info('💾 Saved team settings')
    return ok({ saved: true })
  })
}
