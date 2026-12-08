<!-- src/console/control/UsersConsole/components/TeamBars.vue -->
<template>
  <section class="rounded-box bg-base-200 p-3">
    <div class="flex items-center gap-2" :class="open ? 'mb-2' : ''">
      <h2 class="text-sm font-bold">{{ t('usersConsole.teamBars.title') }}</h2>
      <button
        type="button"
        class="btn btn-ghost btn-xs btn-square"
        :aria-label="t('usersConsole.toolbox.teamSettings')"
        :title="t('usersConsole.toolbox.teamSettings')"
        @click="emit('editTeamSettings')"
      >
        <Pencil class="h-3.5 w-3.5" />
      </button>
      <!-- 畳んでいても、優勝チームだけは見出しで分かるようにする -->
      <span v-if="!open && winnerTeam" class="inline-flex items-center gap-1 text-xs text-warning">
        <Trophy class="h-3.5 w-3.5" />
        {{ t('usersConsole.teamBars.winnerSummary', { team: teamLabel(winnerTeam) }) }}
      </span>
      <button
        type="button"
        class="btn btn-ghost btn-xs btn-square ml-auto"
        :aria-expanded="open"
        :aria-label="open ? t('usersConsole.teamBars.collapse') : t('usersConsole.teamBars.expand')"
        :title="open ? t('usersConsole.teamBars.collapse') : t('usersConsole.teamBars.expand')"
        @click="emit('toggleOpen')"
      >
        <ChevronUp v-if="open" class="h-4 w-4" />
        <ChevronDown v-else class="h-4 w-4" />
      </button>
    </div>
    <p v-if="open && totals.length === 0" class="py-2 text-sm opacity-60">{{ t('usersConsole.table.teamNone') }}</p>
    <ul v-else-if="open" class="flex flex-col gap-2">
      <!-- 優勝チームの行は、軽く強調する (押された優勝ボタンと合わせて、どの行か分かるように) -->
      <li
        v-for="total in totals"
        :key="total.team"
        class="flex flex-wrap items-center gap-2 rounded-box text-sm"
        :class="isWinner(total.team) ? 'ring-1 ring-warning bg-warning/10' : ''"
      >
        <button
          type="button"
          class="w-24 shrink-0 truncate text-left font-semibold hover:underline"
          :class="{ 'text-primary': teamFilter === total.team }"
          :aria-pressed="teamFilter === total.team"
          :title="teamLabel(total.team)"
          @click="emit('filterTeam', teamFilter === total.team ? 'all' : total.team)"
        >
          {{ teamLabel(total.team) }}
        </button>
        <div class="h-5 min-w-12 grow rounded bg-base-300">
          <div
            class="h-5 rounded px-2 text-right text-xs leading-5"
            :class="TEAM_STYLE[total.team].solid"
            :style="{ width: barWidth(total.totalScore) }"
          />
        </div>
        <div class="flex w-32 shrink-0 flex-col items-end leading-tight">
          <span class="font-mono text-xs">{{ formatNumber(total.totalScore) }}</span>
          <span
            class="inline-flex items-center gap-1 text-xs opacity-60"
            :title="t('usersConsole.teamBars.teamScoreLabel')"
          >
            <Flag class="h-3 w-3" aria-hidden="true" />
            {{ formatNumber(total.teamScore) }}
          </span>
        </div>
        <div class="flex shrink-0 items-center gap-1" :aria-label="t('usersConsole.teamBars.teamScoreControls')">
          <button
            v-for="delta in deltas"
            :key="delta"
            type="button"
            class="btn btn-xs"
            :class="delta > 0 ? 'btn-primary' : 'btn-neutral'"
            :aria-label="t('usersConsole.teamBars.adjustTeamScore', { delta: delta > 0 ? `+${delta}` : String(delta) })"
            :title="t('usersConsole.teamBars.adjustTeamScore', { delta: delta > 0 ? `+${delta}` : String(delta) })"
            @click="emit('addTeamScore', total.team, delta)"
          >
            {{ delta > 0 ? '+' : '' }}{{ delta }}
          </button>
        </div>
        <!-- 優勝ボタン: 常に有効。同じチームをもう一度押すと解除 (トグル) -->
        <button
          v-if="winnerEnabled"
          type="button"
          class="btn btn-xs"
          :class="isWinner(total.team) ? 'btn-warning' : 'btn-ghost'"
          :aria-pressed="isWinner(total.team)"
          :aria-label="winnerButtonLabel(total.team)"
          :title="winnerButtonLabel(total.team)"
          @click="emit('declareWinner', total.team)"
        >
          <Trophy class="h-3.5 w-3.5" />
        </button>
      </li>
    </ul>
  </section>
</template>
<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { ChevronDown, ChevronUp, Flag, Pencil, Trophy } from '@lucide/vue'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import type { TeamFilter, TeamTotal } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import type { WinnerType } from '@/types/api'
  import { TEAM_STYLE, isWinnerTeam } from '../scripts/usersConsole'
  const { t } = useI18n()

  const props = withDefaults(
    defineProps<{
      totals: TeamTotal[]
      teamLabel: (team: DaisyUIColorType) => string
      teamFilter: TeamFilter
      open: boolean
      winner?: WinnerType | null
      winnerEnabled?: boolean
    }>(),
    { winner: null, winnerEnabled: false }
  )
  const emit = defineEmits<{
    filterTeam: [team: TeamFilter]
    editTeamSettings: []
    addTeamScore: [team: DaisyUIColorType, delta: number]
    declareWinner: [team: DaisyUIColorType]
    toggleOpen: []
  }>()
  const deltas = [-10, -1, 1, 10] as const
  const maxScore = computed(() => Math.max(...props.totals.map((total) => Math.max(total.totalScore, 0)), 1))
  const barWidth = (score: number) => `${Math.max((Math.max(score, 0) / maxScore.value) * 100, 2)}%`

  const isWinner = (team: DaisyUIColorType) => isWinnerTeam(props.winner, team)
  const winnerTeam = computed(() => props.totals.find((total) => isWinner(total.team))?.team ?? null)
  const winnerButtonLabel = (team: DaisyUIColorType) =>
    isWinner(team) ? t('usersConsole.winner.undeclareTeam') : t('usersConsole.winner.declareTeam')
</script>
