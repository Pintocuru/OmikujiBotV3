<!-- src/console/control/UsersConsole/components/TeamBars.vue -->
<template>
  <section class="rounded-box bg-base-200 p-3">
    <div class="mb-2 flex items-center gap-2">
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
    </div>
    <p v-if="totals.length === 0" class="py-2 text-sm opacity-60">{{ t('usersConsole.table.teamNone') }}</p>
    <ul v-else class="flex flex-col gap-2">
      <li v-for="total in totals" :key="total.team" class="flex flex-wrap items-center gap-2 text-sm">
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
      </li>
    </ul>
  </section>
</template>
<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { Flag, Pencil } from '@lucide/vue'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import type { TeamFilter, TeamTotal } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import { TEAM_STYLE } from '../scripts/usersConsole'
  const { t } = useI18n()

  const props = defineProps<{
    totals: TeamTotal[]
    teamLabel: (team: DaisyUIColorType) => string
    teamFilter: TeamFilter
  }>()
  const emit = defineEmits<{
    filterTeam: [team: TeamFilter]
    editTeamSettings: []
    addTeamScore: [team: DaisyUIColorType, delta: number]
  }>()
  const deltas = [-10, -1, 1, 10] as const
  const maxScore = computed(() => Math.max(...props.totals.map((total) => Math.max(total.totalScore, 0)), 1))
  const barWidth = (score: number) => `${Math.max((Math.max(score, 0) / maxScore.value) * 100, 2)}%`
</script>
