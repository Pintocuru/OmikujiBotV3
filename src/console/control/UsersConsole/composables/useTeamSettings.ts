// src/console/control/UsersConsole/composables/useTeamSettings.ts
import { computed, readonly, ref } from 'vue'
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
const names = ref<TeamNames>({})
/** 読み込みが終わった (成功・失敗どちらでも)。それまでは既定値なので、チームは表示しない */
const ready = ref(false)
let loaded = false
let loading: Promise<string | null> | null = null
let saveQueue: Promise<void> = Promise.resolve()

const messageOf = (error: unknown) => (error instanceof Error ? error.message : String(error))

const teamLabel = (team: DaisyUIColorType): string => names.value[team] ?? defaultTeamName(team)

function currentSettings(): TeamSettingsType {
  return { teamCount: teamCount.value, teamNames: { ...names.value } }
}

function persist(): Promise<void> {
  const snapshot = currentSettings()
  saveQueue = saveQueue.catch(() => undefined).then(() => teamSettingsApi.saveTeamSettings(snapshot))
  return saveQueue
}

/**
 * サーバーの設定を読み込む (読み込み済みなら何もしない)。失敗したらメッセージを返し、次に呼ばれたときにもう一度読む
 * 失敗しても ready にして、既定値で画面を出す (保存するときは、読み込み直してから保存する)
 */
function load(): Promise<string | null> {
  if (loaded) return Promise.resolve(null)
  if (!loading) {
    loading = teamSettingsApi
      .loadTeamSettings()
      .then(
        (settings) => {
          teamCount.value = settings.teamCount
          names.value = settings.teamNames
          loaded = true
          return null
        },
        (error: unknown) => {
          console.error('Failed to load team settings:', error)
          return messageOf(error)
        }
      )
      .finally(() => {
        loading = null
        ready.value = true
      })
  }
  return loading
}

/** 保存する名前を整える (空欄は初期の名前。next に無いチームは、いまの名前のまま) */
function cleanNames(next: TeamNames): TeamNames {
  const cleaned: TeamNames = {}
  for (const team of daisyUIColor) {
    const value = (team in next ? (next[team] ?? '') : (names.value[team] ?? '')).trim().slice(0, MAX_LENGTH)
    if (value !== '') cleaned[team] = value
  }
  return cleaned
}

/** サーバー保存されたチーム数・チーム名を共有する */
export function useTeamSettings() {
  // 読み込みが終わるまでは、チームを出さない (既定の 8 チームが一瞬見えるのを防ぐ)
  const teams = computed(() => (ready.value ? pickTeams(teamCount.value) : []))

  /**
   * チーム数とチーム名をまとめて保存する (保存は1回)
   * 失敗したら元の設定に戻して、メッセージを返す。成功したら null
   */
  const saveSettings = async (next: { teamCount: TeamCountType; names: TeamNames }): Promise<string | null> => {
    // 読み込めていない既定値で、サーバーの設定を上書きしない
    const loadError = await load()
    if (loadError) return loadError

    const previous = { teamCount: teamCount.value, names: names.value }
    teamCount.value = next.teamCount
    names.value = cleanNames(next.names)
    try {
      await persist()
      return null
    } catch (error) {
      console.error('Failed to save team settings:', error)
      teamCount.value = previous.teamCount
      names.value = previous.names
      return messageOf(error)
    }
  }

  void load()
  return { teamCount: readonly(teamCount), teams, teamLabel, ready: readonly(ready), saveSettings }
}
