<!-- src/console/log/StreamActivity/components/StreamActivityBody.vue -->
<!-- 活動の記録画面の本体: 左に配信の一覧、右に選んだ配信の合計とユーザー一覧 -->
<template>
  <main class="mx-auto grid w-full max-w-6xl gap-4 p-4 md:grid-cols-[18rem_minmax(0,1fr)]">
    <aside>
      <StreamActivityList
        :streams="streams"
        :selectedStreamId="selectedStreamId"
        @select="emit('selectStream', $event)"
        @remove="emit('removeStream', $event)"
      />
    </aside>

    <section class="flex min-w-0 flex-col gap-3">
      <p v-if="status === 'loading'" class="py-8 text-center opacity-60">読み込み中...</p>
      <p v-else-if="streams.length === 0" class="py-8 text-center opacity-60">まだ記録がありません</p>
      <p v-else-if="!selectedStreamId || !data" class="py-8 text-center opacity-60">
        配信を選ぶと、ユーザーごとのコメント数・ギフト金額を表示します
      </p>

      <template v-else>
        <StreamActivitySummary :totals="totals" />

        <!-- 並び替え -->
        <div class="flex flex-wrap items-center gap-2">
          <span class="text-sm opacity-60">並び順</span>
          <button
            v-for="(label, key) in activitySortLabels"
            :key="key"
            class="btn btn-sm"
            :class="key === sortKey ? 'btn-primary' : 'btn-outline'"
            @click="sortKey = key"
          >
            {{ label }}
          </button>
        </div>

        <StreamActivityTable :users="sortedUsers" />
      </template>
    </section>
  </main>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import type { StreamActivityDataType, StreamActivityListItemType } from '@/types/api'
  import type { ConsoleStatus } from '@/console/types'
  import StreamActivityList from './StreamActivityList.vue'
  import StreamActivitySummary from './StreamActivitySummary.vue'
  import StreamActivityTable from './StreamActivityTable.vue'
  import {
    activitySortLabels,
    DEFAULT_ACTIVITY_SORT_KEY,
    sortActivityUsers,
    summarizeActivity,
    type ActivitySortKey,
  } from '../scripts/summarizeActivity'

  const props = defineProps<{
    status: ConsoleStatus
    streams: StreamActivityListItemType[]
    selectedStreamId: string | null
    data: StreamActivityDataType | null
  }>()

  const emit = defineEmits<{
    selectStream: [streamId: string]
    removeStream: [streamId: string]
  }>()

  const sortKey = ref<ActivitySortKey>(DEFAULT_ACTIVITY_SORT_KEY)
  const users = computed(() => props.data?.users ?? [])
  const sortedUsers = computed(() => sortActivityUsers(users.value, sortKey.value))
  const totals = computed(() => summarizeActivity(users.value))
</script>
