<!-- src/console/log/ScoreRecords/components/ScoreRecordsBody.vue -->
<template>
  <main class="mx-auto grid w-full max-w-6xl gap-4 p-4 md:grid-cols-[18rem_minmax(0,1fr)]">
    <aside>
      <ScoreRecordList
        :records="records"
        :selectedNumber="selectedNumber"
        @select="emit('select', $event)"
      />
    </aside>

    <section class="flex min-w-0 flex-col gap-3">
      <p v-if="status === 'loading'" class="py-8 text-center opacity-60">読み込み中...</p>
      <p v-else-if="records.length === 0" class="py-8 text-center opacity-60">まだ得点・チームの記録がありません</p>
      <p v-else-if="!selectedRecord" class="py-8 text-center opacity-60">
        左の一覧から記録を選択してください
      </p>
      <template v-else>
        <header class="flex flex-col gap-1">
          <h2 class="text-lg font-bold">第{{ selectedRecord.number }}回：{{ selectedRecord.title || '（タイトルなし）' }}</h2>
          <p class="text-xs opacity-60">{{ formatDateTime(Date.parse(selectedRecord.recordedAt)) }}</p>
          <p v-if="selectedRecord.description" class="whitespace-pre-wrap text-sm">{{ selectedRecord.description }}</p>
        </header>

        <section class="flex flex-col gap-2">
          <h3 class="font-semibold">チーム合計</h3>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div
              v-for="team in teamTotals"
              :key="team.color"
              class="flex items-center justify-between gap-3 rounded-box bg-base-200 px-3 py-2"
            >
              <span class="min-w-0 truncate">{{ team.name }}</span>
              <strong class="shrink-0 font-mono">{{ formatNumber(team.score) }} 点</strong>
            </div>
          </div>
          <p v-if="unassignedScore !== null" class="text-sm opacity-70">
            チーム未所属：{{ formatNumber(unassignedScore) }} 点
          </p>
        </section>

        <section class="flex flex-col gap-2">
          <h3 class="font-semibold">ユーザー別（{{ selectedRecord.users.length }}人）</h3>
          <div class="overflow-x-auto">
            <table class="table table-zebra table-sm">
              <thead>
                <tr>
                  <th>ユーザー</th>
                  <th>チーム</th>
                  <th class="text-right">得点</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in sortedUsers" :key="user.userId">
                  <td>
                    <div class="flex items-center gap-2">
                      <UserIcon :src="user.profileImage" :userName="user.userName" />
                      <span>{{ user.userName || user.userId }}</span>
                    </div>
                  </td>
                  <td>{{ user.team ? selectedRecord.teamNames[user.team] : '未所属' }}</td>
                  <td class="text-right font-mono">{{ formatNumber(user.score) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </template>
    </section>
  </main>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import type { ScoreRecordType } from '@/types/api'
  import type { ConsoleStatus } from '@/console/types'
  import { daisyUIColor } from '@/types/core/DaisyUiTheme'
  import { formatDateTime, formatNumber } from '@/console/common/scripts/formatters'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import ScoreRecordList from './ScoreRecordList.vue'

  const props = defineProps<{
    status: ConsoleStatus
    records: ScoreRecordType[]
    selectedNumber: number | null
    selectedRecord: ScoreRecordType | null
  }>()

  const emit = defineEmits<{
    select: [number: number]
  }>()

  const teamTotals = computed(() => {
    if (!props.selectedRecord) return []
    return daisyUIColor
      .map((color) => {
        const users = props.selectedRecord!.users.filter((user) => user.team === color)
        return {
          color,
          name: props.selectedRecord!.teamNames[color],
          score: users.reduce((sum, user) => sum + user.score, 0),
          count: users.length,
        }
      })
      .filter((team) => team.count > 0)
      .sort((a, b) => b.score - a.score)
  })

  const unassignedScore = computed(() => {
    if (!props.selectedRecord) return null
    const users = props.selectedRecord.users.filter((user) => user.team === null)
    return users.length ? users.reduce((sum, user) => sum + user.score, 0) : null
  })

  const sortedUsers = computed(() =>
    [...(props.selectedRecord?.users ?? [])].sort(
      (a, b) => b.score - a.score || a.userName.localeCompare(b.userName, 'ja')
    )
  )
</script>
