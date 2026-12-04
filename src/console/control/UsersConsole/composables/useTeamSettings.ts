// src/console/control/UsersConsole/composables/useTeamSettings.ts
import { computed, nextTick, ref, watch } from 'vue'
import { daisyUIColor, type DaisyUIColorType } from '@/types/core'
import type { TeamCountType } from '@/console/types'
import { usersMessages } from '../maps/UsersMessageMap'
import { defaultTeamName } from '@/types/api'
import { pickTeams } from '../scripts/usersConsole'
import { teamSettingsApi } from '@/manager/services/teamSettingsApi'
import type { TeamSettingsType } from '@/types/api'

type TeamNames = Partial<Record<DaisyUIColorType, string>>
const DEFAULT_TEAM_COUNT: TeamCountType = 8
const MAX_LENGTH = usersMessages.teamNameDialog.maxLength

// UsersConsole 内で共有するサーバー設定。
const teamCount = ref<TeamCountType>(DEFAULT_TEAM_COUNT)
const ready = ref(false)
const names = ref<TeamNames>({})
let initialized = false
let initialization: Promise<void> | null = null
let loadingFromServer = false
let saveQueue: Promise<void> = Promise.resolve()

const teamLabel = (team: DaisyUIColorType): string => names.value[team] ?? defaultTeamName(team)

function currentSettings(): TeamSettingsType {
  return { teamCount: teamCount.value, teamNames: { ...names.value } }
}

function persist(): Promise<void> {
  const snapshot = currentSettings()
  saveQueue = saveQueue.catch(() => undefined).then(() => teamSettingsApi.saveTeamSettings(snapshot))
  return saveQueue
}

async function initialize(): Promise<void> {
  if (initialized) return
  if (!initialization) {
    initialization = teamSettingsApi
      .loadTeamSettings()
      .then(async (settings) => {
        loadingFromServer = true
        teamCount.value = settings.teamCount
        names.value = settings.teamNames
        await nextTick()
        loadingFromServer = false
        initialized = true
        ready.value = true
      })
      .catch((error) => {
        console.error('Failed to load team settings:', error)
        initialized = true
        ready.value = true
      })
  }
  await initialization
}

/** サーバー保存されたチーム数・チーム名を共有する */
export function useTeamSettings() {
  const teams = computed(() => pickTeams(teamCount.value))

  watch(teamCount, () => {
    if (initialized && !loadingFromServer)
      void persist().catch((error) => console.error('Failed to save team settings:', error))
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
  return { teamCount, teams, teamLabel, saveTeamNames, ready }
}
