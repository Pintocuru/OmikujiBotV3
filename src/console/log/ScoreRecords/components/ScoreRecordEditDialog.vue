<!-- src/console/log/ScoreRecords/components/ScoreRecordEditDialog.vue -->
<!-- 保存済みの記録の、タイトル・概要・記録日時とユーザーごとの得点・チーム、チームの得点を直す。適用するまで保存されない -->
<template>
  <dialog ref="dialogRef" class="modal" @close="emit('closed')">
    <div class="modal-box max-w-2xl">
      <h3 class="text-lg font-bold">{{ t('scoreRecords.editDialog.title', { number: record?.number ?? 0 }) }}</h3>
      <p class="py-2 text-sm opacity-70">{{ t('scoreRecords.editDialog.description') }}</p>
      <div v-if="error" class="alert alert-error my-2 py-2 text-sm">{{ error }}</div>

      <ScoreRecordFields
        ref="fieldsRef"
        v-model:title="title"
        v-model:description="description"
        :disabled="saving"
        @submit="save"
      />

      <div class="mt-4 flex flex-col gap-1">
        <label class="text-sm font-semibold" for="recorded-at">{{
          t('scoreRecords.editDialog.recordedAtLabel')
        }}</label>
        <input
          id="recorded-at"
          v-model="recordedAtLocal"
          type="datetime-local"
          class="input input-bordered input-sm w-fit"
          :disabled="saving"
        />
      </div>

      <section v-if="draftUsers.length > 0" class="mt-4 flex flex-col gap-2">
        <h4 class="font-semibold">{{ t('scoreRecords.editDialog.usersTitle') }}</h4>
        <div class="overflow-x-auto">
          <table class="table table-sm">
            <thead>
              <tr>
                <th>{{ t('scoreRecords.body.columnUser') }}</th>
                <th>{{ t('scoreRecords.body.columnTeam') }}</th>
                <th class="text-right">{{ t('scoreRecords.body.columnScore') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="user in draftUsers" :key="user.userId">
                <td>
                  <div class="flex items-center gap-2">
                    <UserIcon :src="user.profileImage" :userName="user.userName" />
                    <span>{{ user.userName || user.userId }}</span>
                  </div>
                </td>
                <td>
                  <select v-model="user.team" class="select select-bordered select-sm" :disabled="saving">
                    <option :value="null">{{ t('scoreRecords.body.noTeam') }}</option>
                    <option v-for="color in daisyUIColor" :key="color" :value="color">
                      {{ record?.teamNames[color] ?? color }}
                    </option>
                  </select>
                </td>
                <td class="text-right">
                  <input
                    v-model.number="user.score"
                    type="number"
                    class="input input-bordered input-sm w-24 text-right"
                    :disabled="saving"
                    :aria-label="user.userName || user.userId"
                  />
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section v-if="editableTeams.length > 0" class="mt-4 flex flex-col gap-2">
        <h4 class="font-semibold">{{ t('scoreRecords.editDialog.teamScoresTitle') }}</h4>
        <div class="flex flex-col gap-2">
          <div v-for="color in editableTeams" :key="color" class="flex items-center justify-between gap-3">
            <span class="min-w-0 truncate">{{ record?.teamNames[color] ?? color }}</span>
            <input
              v-model.number="draftTeamScores[color]"
              type="number"
              class="input input-bordered input-sm w-24 text-right"
              :disabled="saving"
              :aria-label="record?.teamNames[color] ?? color"
            />
          </div>
        </div>
      </section>

      <div class="modal-action">
        <button class="btn btn-ghost btn-sm" :disabled="saving" @click="close">
          {{ t('common.dialog.cancel') }}
        </button>
        <button class="btn btn-primary btn-sm" :disabled="saving" @click="save">
          <span v-if="saving" class="loading loading-spinner loading-xs" />
          {{ t('common.dialog.apply') }}
        </button>
      </div>
    </div>
    <form method="dialog" class="modal-backdrop">
      <button :disabled="saving">{{ t('common.dialog.close') }}</button>
    </form>
  </dialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, nextTick, ref } from 'vue'
  import ScoreRecordFields from '@/console/common/components/ScoreRecordFields.vue'
  import UserIcon from '@/console/common/components/UserIcon.vue'
  import { daisyUIColor } from '@/types/core/DaisyUiTheme'
  import type { ScoreRecordType, UpdateScoreRecordRequestType } from '@/types/api'

  const { t } = useI18n()

  defineProps<{ saving: boolean; error: string }>()
  const emit = defineEmits<{
    save: [input: UpdateScoreRecordRequestType]
    closed: []
  }>()

  const dialogRef = ref<HTMLDialogElement>()
  const fieldsRef = ref<InstanceType<typeof ScoreRecordFields>>()
  const record = ref<ScoreRecordType | null>(null)
  const title = ref('')
  const description = ref('')
  // datetime-local 用のローカル日時 (recordDate.ts と同じくローカルで判定する)
  const recordedAtLocal = ref('')
  // 下書き (適用するまで元の記録は変わらない)
  const draftUsers = ref<ScoreRecordType['users']>([])
  const draftTeamScores = ref<ScoreRecordType['teamScores']>({})

  const pad = (n: number) => String(n).padStart(2, '0')

  /** ISO 日時 → datetime-local 用のローカル日時。読めなければ空文字 */
  const toLocalInput = (iso: string) => {
    const date = new Date(iso)
    if (Number.isNaN(date.getTime())) return ''
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
  }

  // チーム得点を直せるのは、メンバーがいるかチーム得点があるチームだけ (詳細と同じ絞り込み)
  const editableTeams = computed(() => {
    const target = record.value
    if (!target) return []
    return daisyUIColor.filter(
      (color) => target.users.some((user) => user.team === color) || (target.teamScores[color] ?? 0) !== 0
    )
  })

  const open = (target: ScoreRecordType) => {
    record.value = target
    title.value = target.title
    description.value = target.description
    recordedAtLocal.value = toLocalInput(target.recordedAt)
    draftUsers.value = target.users.map((user) => ({ ...user }))
    draftTeamScores.value = { ...target.teamScores }
    dialogRef.value?.showModal()
    void nextTick(() => fieldsRef.value?.focusTitle())
  }
  const close = () => dialogRef.value?.close()
  const save = () => {
    if (!record.value) return
    const original = new Map(record.value.users.map((user) => [user.userId, user]))
    const users = draftUsers.value.map((user) => ({
      ...user,
      score: Number.isFinite(user.score) ? user.score : (original.get(user.userId)?.score ?? 0),
    }))
    const teamScores: ScoreRecordType['teamScores'] = {}
    for (const color of editableTeams.value) {
      const value = draftTeamScores.value[color]
      teamScores[color] = Number.isFinite(value) ? value : (record.value.teamScores[color] ?? 0)
    }
    const parsedDate = new Date(recordedAtLocal.value)
    const recordedAt = !Number.isNaN(parsedDate.getTime()) ? parsedDate.toISOString() : record.value.recordedAt
    emit('save', {
      number: record.value.number,
      title: title.value.trim(),
      description: description.value.trim(),
      recordedAt,
      users,
      teamScores,
    })
  }

  defineExpose({ open, close })
</script>
