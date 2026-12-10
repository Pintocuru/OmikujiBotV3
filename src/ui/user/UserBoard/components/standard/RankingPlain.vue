<!-- src/ui/user/UserBoard/components/standard/RankingPlain.vue -->
<!-- 個人の得点リスト (背景なし・小さめの文字)。ゲーム画面の全体表示に重ねる用。0 点のユーザーは出さない -->
<template>
  <div class="flex flex-col gap-0.5" :style="boardPlainRootStyle(settings)">
    <div
      v-for="row in rows"
      :key="row.user.userId"
      class="flex items-center gap-1 rounded-md px-1 text-sm transition-all"
      :style="isWinner(row.user.userId) ? winnerRowStyle() : {}"
    >
      <!-- 順位 (上位3位は accent) -->
      <span
        class="min-w-5 shrink-0 text-center font-bold tabular-nums"
        :style="row.rank <= RANK_ROW_ALPHA.length ? { color: 'var(--rk-accent)' } : {}"
      >
        {{ row.rank }}
      </span>

      <UserAvatar :user="row.user" :size="20" :style="{ boxShadow: '0 0 0 1.5px var(--rk-bg)' }" />

      <!-- チーム色 -->
      <span
        v-if="row.user.team"
        class="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
        :style="{ backgroundColor: teamColor(row.user.team), boxShadow: '0 0 0 1.5px var(--rk-bg)' }"
      />

      <!-- 名前 -->
      <span class="min-w-0 grow truncate font-bold" :style="{ color: 'var(--rk-name)' }">{{ row.user.userName }}</span>

      <!-- 優勝バッジ -->
      <WinnerBadge v-if="isWinner(row.user.userId)" />

      <!-- 得点 -->
      <span class="shrink-0 font-bold tabular-nums">{{ formatScore(row.user.score) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@/types/ui/user'
  import {
    buildRanking,
    excludeZeroScore,
    formatScore,
    RANKING_PLAIN_LIMIT,
    selectRankingRows,
  } from '../../scripts/boardData'
  import { boardPlainRootStyle, RANK_ROW_ALPHA, teamColor, winnerRowStyle } from '../../parts/boardStyle'
  import UserAvatar from '../../parts/UserAvatar.vue'
  import WinnerBadge from '../../parts/WinnerBadge.vue'

  const props = withDefaults(
    defineProps<{ users: UserStatsRecord[]; settings: UserBoardType; winner?: WinnerType | null }>(),
    {
      winner: null,
    }
  )

  // 0 点を除いた上で順位をつける。圏外の優勝者は末尾に足す (優勝者が 0 点なら出ない)
  const rows = computed(() =>
    selectRankingRows(
      buildRanking(excludeZeroScore(props.users), Number.POSITIVE_INFINITY),
      RANKING_PLAIN_LIMIT,
      props.winner?.userId
    )
  )

  const isWinner = (userId: string) => props.winner?.userId === userId
</script>
