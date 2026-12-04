<template>
  <section class="rounded-box bg-base-200 p-3">
    <div class="mb-2 flex items-center gap-2">
      <h2 class="text-sm font-bold">{{ usersMessages.teamBars.title }}</h2>
      <button type="button" class="btn btn-ghost btn-xs btn-square" :aria-label="usersMessages.toolbox.teamSettings" :title="usersMessages.toolbox.teamSettings" @click="emit('editTeamSettings')">
        <Pencil class="h-3.5 w-3.5" />
      </button>
    </div>
    <p v-if="totals.length === 0" class="py-2 text-sm opacity-60">{{ usersMessages.toolbox.teamNone }}</p>
    <ul v-else class="flex flex-col gap-2">
      <li v-for="total in totals" :key="total.team" class="flex items-center gap-2 text-sm">
        <button type="button" class="w-24 shrink-0 truncate text-left font-semibold hover:underline" :class="{ 'text-primary': teamFilter === total.team }" :aria-pressed="teamFilter === total.team" :title="teamLabel(total.team)" @click="emit('filterTeam', teamFilter === total.team ? 'all' : total.team)">{{ teamLabel(total.team) }}</button>
        <div class="h-5 min-w-12 grow rounded bg-base-300" :title="usersMessages.teamBars.total(formatNumber(total.totalScore), total.memberCount)">
          <div class="h-5 rounded px-2 text-right text-xs leading-5" :class="TEAM_STYLE[total.team].solid" :style="{ width: barWidth(total.totalScore) }" />
        </div>
        <span class="w-24 shrink-0 text-right font-mono text-xs">{{ usersMessages.teamBars.total(formatNumber(total.totalScore), total.memberCount) }}</span>
      </li>
    </ul>
  </section>
</template>
<script setup lang="ts">
  import { computed } from 'vue'
  import { Pencil } from '@lucide/vue'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import type { TeamFilter, TeamTotal } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { TEAM_STYLE } from '../scripts/usersConsole'
  const props = defineProps<{ totals: TeamTotal[]; teamLabel: (team: DaisyUIColorType) => string; teamFilter: TeamFilter }>()
  const emit = defineEmits<{ filterTeam: [team: TeamFilter]; editTeamSettings: [] }>()
  const maxScore = computed(() => Math.max(...props.totals.map((total) => Math.max(total.totalScore, 0)), 1))
  const barWidth = (score: number) => `${Math.max((Math.max(score, 0) / maxScore.value) * 100, 2)}%`
</script>