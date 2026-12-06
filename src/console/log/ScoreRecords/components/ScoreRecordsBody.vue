<!-- src/console/log/ScoreRecords/components/ScoreRecordsBody.vue -->
<template>
  <main class="mx-auto grid w-full max-w-6xl gap-4 p-4 md:grid-cols-[18rem_minmax(0,1fr)]">
    <aside class="flex min-w-0 flex-col gap-4">
      <RecordCalendar :recordDates="recordDates" :selectedDate="selectedDate" @select="emit('selectDate', $event)" />
      <ScoreRecordList :records="records" :selectedNumber="selectedNumber" @select="emit('select', $event)" />
    </aside>

    <section class="flex min-w-0 flex-col gap-3">
      <p v-if="status === 'loading'" class="py-8 text-center opacity-60">{{ t('scoreRecords.body.loading') }}</p>
      <p v-else-if="records.length === 0" class="py-8 text-center opacity-60">
        {{ t('scoreRecords.body.noRecords') }}
      </p>
      <p v-else-if="!selectedRecord" class="py-8 text-center opacity-60">
        {{ t('scoreRecords.body.selectRecord') }}
      </p>
      <template v-else>
        <header class="flex flex-col gap-1">
          <div class="flex items-start justify-between gap-2">
            <h2 class="text-lg font-bold">
              {{
                t('scoreRecords.record.heading', {
                  number: selectedRecord.number,
                  title: selectedRecord.title || t('scoreRecords.record.untitled'),
                })
              }}
            </h2>
            <!-- 記録の修正 (タイトル・概要) / 削除 -->
            <div class="flex shrink-0 gap-1">
              <button
                class="btn btn-ghost btn-xs gap-1"
                :title="t('scoreRecords.record.editTitle')"
                @click="emit('edit', selectedRecord)"
              >
                <Pencil class="h-3 w-3" />
                {{ t('scoreRecords.record.edit') }}
              </button>
              <button class="btn btn-ghost btn-xs gap-1 text-error" @click="emit('remove', selectedRecord)">
                <Trash2 class="h-3 w-3" />
                {{ t('scoreRecords.record.remove') }}
              </button>
            </div>
          </div>
          <p class="text-xs opacity-60">{{ formatDateTime(Date.parse(selectedRecord.recordedAt)) }}</p>
          <p v-if="selectedRecord.description" class="whitespace-pre-wrap text-sm">{{ selectedRecord.description }}</p>
        </header>

        <section class="flex flex-col gap-2">
          <h3 class="font-semibold">{{ t('scoreRecords.body.teamTotals') }}</h3>
          <div class="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <div
              v-for="team in teamTotals"
              :key="team.color"
              class="flex items-center justify-between gap-3 rounded-box bg-base-200 px-3 py-2"
            >
              <span class="min-w-0 truncate">{{ team.name }}</span>
              <span class="flex shrink-0 flex-col items-end leading-tight">
                <strong class="font-mono">{{
                  t('scoreRecords.body.points', { score: formatNumber(team.score) })
                }}</strong>
                <span v-if="team.teamScore !== 0" class="text-xs opacity-60">
                  {{
                    t('scoreRecords.body.breakdown', {
                      member: formatNumber(team.memberScore),
                      team: formatNumber(team.teamScore),
                    })
                  }}
                </span>
              </span>
            </div>
          </div>
          <p v-if="unassignedScore !== null" class="text-sm opacity-70">
            {{ t('scoreRecords.body.unassigned', { score: formatNumber(unassignedScore) }) }}
          </p>
        </section>

        <section class="flex flex-col gap-2">
          <h3 class="font-semibold">
            {{
              t('scoreRecords.body.usersTitle', {
                count: selectedRecord.users.length,
              })
            }}
          </h3>
          <p class="text-xs opacity-60">{{ t('scoreRecords.body.usersNote') }}</p>
          <p v-if="selectedRecord.users.length === 0" class="py-2 text-sm opacity-60">
            {{ t('scoreRecords.body.noUsers') }}
          </p>
          <div v-else class="overflow-x-auto">
            <table class="table table-zebra table-sm">
              <thead>
                <tr>
                  <th>{{ t('scoreRecords.body.columnUser') }}</th>
                  <th>{{ t('scoreRecords.body.columnTeam') }}</th>
                  <th class="text-right">{{ t('scoreRecords.body.columnScore') }}</th>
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
                  <td>{{ user.team ? selectedRecord.teamNames[user.team] : t('scoreRecords.body.noTeam') }}</td>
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
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import type { ScoreRecordType } from '@/types/api'
  import type { ConsoleStatus } from '@/console/types'
  import { daisyUIColor } from '@/types/core/DaisyUiTheme'
  import { formatDateTime, formatNumber } from '@/console/common/scripts/formatters'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import { Pencil, Trash2 } from '@lucide/vue'
  import RecordCalendar from '@/console/common/components/RecordCalendar.vue'
  import ScoreRecordList from './ScoreRecordList.vue'

  const { t } = useI18n()

  const props = defineProps<{
    status: ConsoleStatus
    records: ScoreRecordType[] // カレンダーで選んだ日の記録
    recordDates: string[]
    selectedDate: string | null
    selectedNumber: number | null
    selectedRecord: ScoreRecordType | null
  }>()

  const emit = defineEmits<{
    selectDate: [date: string]
    select: [number: number]
    edit: [record: ScoreRecordType]
    remove: [record: ScoreRecordType]
  }>()

  // チーム合計 = メンバーの得点の合計 + チーム自体の得点 (古い記録には、チーム自体の得点がない)
  // メンバーもチーム得点もないチームは出さない
  const teamTotals = computed(() => {
    const record = props.selectedRecord
    if (!record) return []
    return daisyUIColor
      .map((color) => {
        const users = record.users.filter((user) => user.team === color)
        const memberScore = users.reduce((sum, user) => sum + user.score, 0)
        const teamScore = record.teamScores[color] ?? 0
        return {
          color,
          name: record.teamNames[color],
          memberScore,
          teamScore,
          score: memberScore + teamScore,
          count: users.length,
        }
      })
      .filter((team) => team.count > 0 || team.teamScore !== 0)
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
