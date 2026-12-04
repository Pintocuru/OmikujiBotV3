// src/console/control/UsersConsole/composables/useTeamSettings.ts
import { computed, ref, watch } from 'vue'
import { daisyUIColor, type DaisyUIColorType } from '@/types/core'
import type { TeamCountType } from '@/console/types'
import { usersMessages } from '../maps/UsersMessageMap'
import { defaultTeamName, pickTeams } from '../scripts/usersConsole'
import { teamSettingsApi } from '@/manager/services/teamSettingsApi'
import type { TeamSettingsType } from '@/types/api'

type TeamNames = Partial<Record<DaisyUIColorType, string>>
const DEFAULT_TEAM_COUNT: TeamCountType = 8
const MAX_LENGTH = usersMessages.teamNameDialog.maxLength

// UsersConsole は画面内で一度だけ共有状態を使う。
const teamCount = ref<TeamCountType>(DEFAULT_TEAM_COUNT)
const names = ref<TeamNames>({})
let initialized = false
let initialization: Promise<void> | null = null
let saveQueue = Promise.resolve()

const teamLabel = (team: DaisyUIColorType): string => names.value[team] ?? defaultTeamName(team)

function currentSettings(): TeamSettingsType {
  return { teamCount: teamCount.value, teamNames: { ...names.value } }
}

function persist(): Promise<void> {
  const snapshot = currentSettings()
  saveQueue = saveQueue.then(() => teamSettingsApi.saveTeamSettings(snapshot))
  return saveQueue
}

async function initialize(): Promise<void> {
  if (initialized) return
  if (!initialization) {
    initialization = teamSettingsApi.loadTeamSettings().then((settings) => {
      teamCount.value = settings.teamCount
      names.value = settings.teamNames
      initialized = true
    }).catch((error) => {
      console.error('Failed to load team settings:', error)
      initialized = true
    })
  }
  await initialization
}

/** サーバー保存されたチーム数・チーム名を共有する */
export function useTeamSettings() {
  const teams = computed(() => pickTeams(teamCount.value))

  // 初期ロード完了後の変更だけを保存する。
  watch(teamCount, () => {
    if (initialized) void persist().catch((error) => console.error('Failed to save team settings:', error))
  })

  const saveTeamNames = async (next: Partial<Record<DaisyUIColorType, string>>) => {
    const cleaned: TeamNames = {}
    for (const team of daisyUIColor) {
      const value = (team in next ? (next[team] ?? '') : (names.value[team] ?? '')).trim().slice(0, MAX_LENGTH)
      if (value !== '') cleaned[team] = value
    }
    names.value = cleaned
    if (initialized) {
      try {
        await persist()
      } catch (error) {
        console.error('Failed to save team settings:', error)
      }
    }
  }

  void initialize()

  return { teamCount, teams, teamLabel, saveTeamNames }
}
