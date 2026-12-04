<!-- src/console/log/StreamActivity/components/StreamActivitySummary.vue -->
<!-- 1枠の合計: 参加ユーザー数・合計コメント数・合計ギフト金額 -->
<template>
  <div class="stats stats-vertical sm:stats-horizontal bg-base-200 w-full shadow-sm">
    <div class="stat py-2">
      <div class="stat-title">参加ユーザー</div>
      <div class="stat-value text-2xl">{{ formatNumber(totals.userCount) }}<span class="text-sm"> 人</span></div>
    </div>
    <div class="stat py-2">
      <div class="stat-title">合計コメント数</div>
      <div class="stat-value text-2xl">{{ formatNumber(totals.totalComments) }}<span class="text-sm"> コメ</span></div>
    </div>
    <div class="stat py-2">
      <div class="stat-title">合計ギフト金額</div>
      <div class="stat-value text-2xl">{{ formatNumber(totals.totalGiftPrice) }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { formatNumber } from '@/console/common/scripts/formatters'
  import type { ActivityTotals } from '../scripts/summarizeActivity'

  defineProps<{ totals: ActivityTotals }>()
</script>
