// src/types/api/teamSettings/TeamSettingsApi.ts
import { z } from 'zod'
import { daisyUIColor } from '@/types/core/DaisyUiTheme'

export const TeamSettingsSchema = z.object({
  teamCount: z.union([
    z.literal(0),
    z.literal(2),
    z.literal(3),
    z.literal(4),
    z.literal(5),
    z.literal(6),
    z.literal(7),
    z.literal(8),
  ]),
  teamNames: z.partialRecord(z.enum(daisyUIColor), z.string().trim().min(1).max(20)).default({}),
})
export type TeamSettingsType = z.infer<typeof TeamSettingsSchema>

export const TeamSettingsResponseSchema = TeamSettingsSchema
export type TeamSettingsResponseType = z.infer<typeof TeamSettingsResponseSchema>
export const SaveTeamSettingsRequestSchema = TeamSettingsSchema
