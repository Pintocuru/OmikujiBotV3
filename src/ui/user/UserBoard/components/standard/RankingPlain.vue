<!-- src/ui/user/UserBoard/components/standard/RankingPlain.vue -->
<!-- 個人の得点リスト (背景なし・小さめの文字)。ゲーム画面の全体表示に重ねる用。0 点のユーザーは出さない -->
<!-- 得点のあるユーザーがいないときは、配置確認用のプレースホルダを 5 秒だけ出して消す (常時出すとゲーム画面の邪魔になるため) -->
<template>
  <div class="flex flex-col gap-0.5" :style="boardPlainRootStyle(settings)">
    <template v-if="rows.length === 0 && showEmptyPlaceholder">
      <div
        v-for="rank in EMPTY_PLACEHOLDER_RANKS"
        :key="rank"
        class="flex items-center gap-1 rounded-md px-1 text-sm opacity-60"
      >
        <span
          class="min-w-5 shrink-0 text-center font-bold tabular-nums"
          :style="rank <= RANK_ROW_ALPHA.length ? { color: 'var(--rk-accent)' } : {}"
        >
          {{ rank }}
        </span>
        <span class="min-w-0 grow truncate font-bold" :style="{ color: 'var(--rk-name)' }">---</span>
        <span class="shrink-0 font-bold tabular-nums">0</span>
      </div>
    </template>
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
  import { computed, onUnmounted, ref, watch } from 'vue'
  import type { UserStatsRecord, WinnerType } from '@/types/api'
  import type { UserBoardType } from '@/types/ui/user'
  import {
    buildRanking,
    excludeZeroScore,
    formatScore,
    RANKING_PLAIN_LIMIT,
    selectRankingRows,
  } from '@/ui/user/UserBoard/scripts/boardData'
  import { boardPlainRootStyle, RANK_ROW_ALPHA, teamColor, winnerRowStyle } from '@/ui/user/UserBoard/boardStyle'
  import UserAvatar from '@/ui/user/UserBoard/components/UserAvatar.vue'
  import WinnerBadge from '@/ui/user/UserBoard/components/WinnerBadge.vue'

  const props = withDefaults(
    defineProps<{
      users: UserStatsRecord[]
      settings: UserBoardType
      winner?: WinnerType | null
    }>(),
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

  /** 得点のあるユーザーがいないときのプレースホルダの順位 (配置と大きさの確認用) */
  const EMPTY_PLACEHOLDER_RANKS = [1, 2, 3] as const
  /** プレースホルダを出す時間 (ms)。過ぎたら消して、ゲーム画面に何も残さない */
  const EMPTY_PLACEHOLDER_MS = 5000

  const showEmptyPlaceholder = ref(false)
  let emptyTimer: ReturnType<typeof setTimeout> | undefined

  // 空になったら 5 秒だけプレースホルダを出す (表示開始時と、得点が全て消えたとき)
  watch(
    () => rows.value.length,
    (length) => {
      clearTimeout(emptyTimer)
      if (length > 0) {
        showEmptyPlaceholder.value = false
        return
      }
      showEmptyPlaceholder.value = true
      emptyTimer = setTimeout(() => {
        showEmptyPlaceholder.value = false
      }, EMPTY_PLACEHOLDER_MS)
    },
    { immediate: true }
  )

  onUnmounted(() => clearTimeout(emptyTimer))
</script>
