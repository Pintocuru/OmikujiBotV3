<!-- src/console/control/UsersConsole/components/TeamBars.vue -->
<template>
  <section v-if="totals.length !== 0" class="rounded-box bg-base-200 p-3">
    <ul class="flex flex-col gap-1.5">
      <!-- TODO:並べ替えは得点順ではなく、色の順番でよい -->
      <li v-for="total in totals" :key="total.team" class="flex flex-wrap items-center gap-2 text-sm">
        <span class="w-20 shrink-0 truncate">{{ teamLabel(total.team) }}</span>
        <div class="h-5 min-w-12 grow rounded bg-base-300">
          <div
            class="h-5 rounded px-2 text-right text-xs leading-5"
            :class="TEAM_STYLE[total.team].solid"
            :style="{ width: barWidth(total.totalScore) }"
          />
        </div>
        <div class="flex w-40 shrink-0 flex-col items-end leading-tight">
          <span class="font-mono">{{
            usersMessages.teamBars.total(formatNumber(total.totalScore), total.memberCount)
          }}</span>
        </div>
        <!-- TODO:適用というボタンではなく、ユーザーと同じ+1 / -1 のボタンにする -->
        <button class="btn btn-xs btn-primary" :disabled="!canApply(total)" @click="apply(total)">
          {{ usersMessages.teamBars.apply }}
        </button>
      </li>
    </ul>
  </section>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { formatNumber } from '@/console/common/scripts/formatters'
  import type { TeamTotal } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { TEAM_STYLE } from '../scripts/usersConsole'

  const props = defineProps<{ totals: TeamTotal[]; teamLabel: (team: DaisyUIColorType) => string }>()
  const emit = defineEmits<{
    addTeamScore: [team: DaisyUIColorType, delta: number]
    addMemberScore: [team: DaisyUIColorType, delta: number]
  }>()

  const scoreDelta = ref(1)
  const target = ref<'team' | 'members'>('team')

  const maxScore = computed(() => Math.max(...props.totals.map((t) => t.totalScore), 1))
  // マイナスの合計や、0 点のチームも、最低限の幅で見えるようにする
  const barWidth = (score: number) => `${Math.max((Math.max(score, 0) / maxScore.value) * 100, 2)}%`

  // メンバー全員への加点は、メンバーがいないチームには何も起きないので押せない
  const canApply = (total: TeamTotal) =>
    Number.isFinite(scoreDelta.value) && scoreDelta.value !== 0 && (target.value === 'team' || total.memberCount > 0)

  const apply = (total: TeamTotal) => {
    if (target.value === 'team') emit('addTeamScore', total.team, scoreDelta.value)
    else emit('addMemberScore', total.team, scoreDelta.value)
  }
</script>
