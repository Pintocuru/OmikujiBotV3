// server/core/services/teamSettingsService.ts
// UsersConsole のチーム設定を読み書きする。API ハンドラー以外のサーバー処理からも利用できる。
import * as fileSystem from '@server/core/services/fileSystemService'
import { FILE_NAME } from '@server/core/constants'
import { withLock } from '@server/core/utils/mutex'
import { TeamSettingsSchema, type TeamSettingsType } from '@/types/api'

const DEFAULT_SETTINGS: TeamSettingsType = { teamCount: 8, teamNames: {} }
// メモリのキャッシュ。書き込みはこのサービスだけが行う前提 (teamSettings.json を手で書き換えたときは、サーバーを再起動する)
let cache: TeamSettingsType | null = null

const cloneSettings = (settings: TeamSettingsType): TeamSettingsType => ({
  teamCount: settings.teamCount,
  teamNames: { ...settings.teamNames },
})

/** チーム設定を取得。ファイル未作成なら既定値を返す */
export async function getTeamSettings(): Promise<TeamSettingsType> {
  if (cache) return cloneSettings(cache)
  return withLock('team-settings', async () => {
    if (cache) return cloneSettings(cache)
    let loaded: TeamSettingsType
    try {
      loaded = TeamSettingsSchema.parse(await fileSystem.loadFile('data', FILE_NAME.teamSettings))
    } catch (error: any) {
      if (error?.code === 'ENOENT') loaded = DEFAULT_SETTINGS
      else throw error
    }
    cache = loaded
    return cloneSettings(loaded)
  })
}

/** チーム設定を全件保存 */
export async function saveTeamSettings(settings: TeamSettingsType): Promise<void> {
  const validated = TeamSettingsSchema.parse(settings)
  return withLock('team-settings', async () => {
    await fileSystem.saveFile('data', FILE_NAME.teamSettings, JSON.stringify(validated))
    cache = validated
  })
}
