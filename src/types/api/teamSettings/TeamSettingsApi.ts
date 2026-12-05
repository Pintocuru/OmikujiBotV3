// src/types/api/teamSettings/TeamSettingsApi.ts
import { z } from 'zod'
import { daisyUIColor, type DaisyUIColorType } from '@/types/core/DaisyUiTheme'

/** チーム名の最大文字数 (画面の入力欄と API の検証で共有する) */
export const TEAM_NAME_MAX = 20

/** チームの数。0 は「チーム区分なし」。1 以上は、チーム色の先頭から (TEAM_COLOR_ORDER) その数だけ使う */
export const teamCounts = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const
export type TeamCountType = (typeof teamCounts)[number]

/** チーム色の使う順 (チーム数 N のとき、先頭から N 色)。初期の名前「チーム1〜8」もこの順で決まる */
export const TEAM_COLOR_ORDER: readonly DaisyUIColorType[] = [
  'error',
  'info',
  'warning',
  'success',
  'primary',
  'secondary',
  'accent',
  'neutral',
]

/** チームの初期の名前 (「チーム1」〜「チーム8」)。チーム数を変えても名前は変わらない */
export function defaultTeamName(team: DaisyUIColorType): string {
  return `チーム${TEAM_COLOR_ORDER.indexOf(team) + 1}`
}

export const TeamSettingsSchema = z.object({
  teamCount: z.union([
    z.literal(0),
    z.literal(1),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
  ]),
  teamNames: z.partialRecord(z.enum(daisyUIColor), z.string().trim().min(1).max(TEAM_NAME_MAX)).default({}),
})
export type TeamSettingsType = z.infer<typeof TeamSettingsSchema>

export const TeamSettingsResponseSchema = TeamSettingsSchema
export type TeamSettingsResponseType = z.infer<typeof TeamSettingsResponseSchema>
export const SaveTeamSettingsRequestSchema = TeamSettingsSchema
