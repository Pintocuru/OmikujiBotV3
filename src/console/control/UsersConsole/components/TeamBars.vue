<!-- src/console/control/UsersConsole/components/TeamBars.vue -->
<template>
  <section class="rounded-box bg-base-200 p-3">
    <div class="mb-2 flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-sm font-bold">{{ usersMessages.teamBars.title }}</h2>
      <button type="button" class="btn btn-ghost btn-xs" @click="emit('editTeamSettings')">{{ usersMessages.toolbox.teamSettings }}</button>
      <div class="flex flex-wrap items-center gap-1">
        <button
          type="button"
          class="btn btn-xs"
          :class="teamFilter === 'all' ? 'btn-primary' : 'btn-ghost'"
          @click="emit('filterTeam', 'all')"
        >{{ usersMessages.toolbox.filterAll }}</button>
        <button
          type="button"
          class="btn btn-xs"
          :class="teamFilter === 'none' ? 'btn-primary' : 'btn-ghost'"
          @click="emit('filterTeam', 'none')"
        >{{ usersMessages.toolbox.filterNone }}</button>
      </div>
    </div>

    <p v-if="totals.length === 0" class="py-2 text-sm opacity-60">{{ usersMessages.toolbox.teamNone }}</p>
    <ul v-else class="flex flex-col gap-2">
      <li v-for="total in totals" :key="total.team" class="flex flex-wrap items-center gap-2 text-sm">
        <button
          type="button"
          class="w-24 shrink-0 truncate text-left font-semibold hover:underline"
          :class="{ 'text-primary': teamFilter === total.team }"
          :aria-pressed="teamFilter === total.team"
          :title="teamLabel(total.team)"
          @click="emit('filterTeam', teamFilter === total.team ? 'all' : total.team)"
        >{{ teamLabel(total.team) }}</button>

        <div class="h-5 min-w-12 grow rounded bg-base-300" :title="usersMessages.teamBars.total(formatNumber(total.totalScore), total.memberCount)">
          <div
            class="h-5 rounded px-2 text-right text-xs leading-5"
            :class="TEAM_STYLE[total.team].solid"
            :style="{ width: barWidth(total.totalScore) }"
          />
        </div>
        <span class="w-24 shrink-0 text-right font-mono text-xs">
          {{ usersMessages.teamBars.total(formatNumber(total.totalScore), total.memberCount) }}
        </span>

        <div class="flex shrink-0 items-center gap-1">
          <span class="w-12 text-right text-xs opacity-60">{{ usersMessages.teamBars.targetTeam }}</span>
          <button type="button" class="btn btn-xs btn-neutral" :aria-label="` ${teamLabel(total.team)} ${usersMessages.teamBars.targetTeam} -${step}`" @click="emit('addTeamScore', total.team, -step)">−{{ step }}</button>
          <button type="button" class="btn btn-xs btn-primary" :aria-label="` ${teamLabel(total.team)} ${usersMessages.teamBars.targetTeam} +${step}`" @click="emit('addTeamScore', total.team, step)">+{{ step }}</button>
        </div>
        <div class="flex shrink-0 items-center gap-1">
          <span class="w-12 text-right text-xs opacity-60">{{ usersMessages.teamBars.targetMembers }}</span>
          <button type="button" class="btn btn-xs btn-neutral" :disabled="total.memberCount === 0" :aria-label="` ${teamLabel(total.team)} ${usersMessages.teamBars.targetMembers} -${step}`" @click="emit('addMemberScore', total.team, -step)">−{{ step }}</button>
          <button type="button" class="btn btn-xs btn-primary" :disabled="total.memberCount === 0" :aria-label="` ${teamLabel(total.team)} ${usersMessages.teamBars.targetMembers} +${step}`" @click="emit('addMemberScore', total.team, step)">+{{ step }}</button>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import type { TeamFilter, TeamTotal } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { TEAM_STYLE } from '../scripts/usersConsole'

  const props = defineProps<{
    totals: TeamTotal[]
    teamLabel: (team: DaisyUIColorType) => string
    teamFilter: TeamFilter
    step: number
  }>()
  const emit = defineEmits<{
    filterTeam: [team: TeamFilter]
    editTeamSettings: []
    addTeamScore: [team: DaisyUIColorType, delta: number]
    addMemberScore: [team: DaisyUIColorType, delta: number]
  }>()

  const maxScore = computed(() => Math.max(...props.totals.map((total) => Math.max(total.totalScore, 0)), 1))
  const barWidth = (score: number) => `${Math.max((Math.max(score, 0) / maxScore.value) * 100, 2)}%`
</script>
