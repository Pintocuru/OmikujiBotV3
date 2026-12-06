<!-- src/console/log/ScoreRecords/components/ScoreRecordEditDialog.vue -->
<!-- 保存済みの記録の、タイトル・概要・記録日時とユーザーごとの得点・チーム、チームの得点を直す。適用するまで保存されない -->
<template>
  <ModalDialog
    ref="modalDialogRef"
    size="xl"
    :title="t('scoreRecords.editDialog.title', { number: record?.number ?? 0 })"
    :busy="saving"
    @close="emit('closed')"
  >
    <p class="py-2 text-sm opacity-70">{{ t('scoreRecords.editDialog.description') }}</p>
    <ErrorAlert v-if="error" class="my-2">{{ error }}</ErrorAlert>

    <ScoreRecordFields
      ref="fieldsRef"
      v-model:title="title"
      v-model:description="description"
      :disabled="saving"
      @submit="save"
    />

    <div class="mt-4 flex flex-col gap-1">
      <label class="text-sm font-semibold" for="recorded-at">{{ t('scoreRecords.editDialog.recordedAtLabel') }}</label>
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
                <UserCell :src="user.profileImage" :name="user.userName || user.userId" />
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

    <template #actions>
      <button class="btn btn-ghost btn-sm" :disabled="saving" @click="close">
        {{ t('common.dialog.cancel') }}
      </button>
      <button class="btn btn-primary btn-sm" :disabled="saving" @click="save">
        <span v-if="saving" class="loading loading-spinner loading-xs" />
        {{ t('common.dialog.apply') }}
      </button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed, nextTick, ref } from 'vue'
  import { toLocalInputValue } from '@/console/common/scripts/recordDate'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import ScoreRecordFields from '@/console/common/components/ScoreRecordFields.vue'
  import UserCell from '@/console/common/components/UserCell.vue'
  import ErrorAlert from '@/console/common/components/ErrorAlert.vue'
  import { daisyUIColor } from '@/types/core/DaisyUiTheme'
  import type { ScoreRecordType, UpdateScoreRecordRequestType } from '@/types/api'

  const { t } = useI18n()

  defineProps<{ saving: boolean; error: string }>()
  const emit = defineEmits<{
    save: [input: UpdateScoreRecordRequestType]
    closed: []
  }>()

  const modalDialogRef = ref<InstanceType<typeof ModalDialog>>()
  const fieldsRef = ref<InstanceType<typeof ScoreRecordFields>>()
  const record = ref<ScoreRecordType | null>(null)
  const title = ref('')
  const description = ref('')
  // datetime-local 用のローカル日時 (recordDate.ts と同じくローカルで判定する)
  const recordedAtLocal = ref('')
  let initialRecordedAtLocal = '' // 開いたときの値 (datetime-local は分までなので、触っていなければ元の日時を使う)
  // 下書き (適用するまで元の記録は変わらない)
  const draftUsers = ref<ScoreRecordType['users']>([])
  const draftTeamScores = ref<ScoreRecordType['teamScores']>({})

  // チーム得点を直せるのは、メンバーがいるかチーム得点があるチームだけ (詳細と同じ絞り込み)
  // メンバーのチームを付け替えたら、下書きに合わせて増減する (チーム得点を入力済みのチームは残す)
  const editableTeams = computed(() => {
    const target = record.value
    if (!target) return []
    return daisyUIColor.filter(
      (color) =>
        draftUsers.value.some((user) => user.team === color) ||
        (target.teamScores[color] ?? 0) !== 0 ||
        (draftTeamScores.value[color] ?? 0) !== 0
    )
  })

  const open = (target: ScoreRecordType) => {
    record.value = target
    title.value = target.title
    description.value = target.description
    recordedAtLocal.value = toLocalInputValue(target.recordedAt)
    initialRecordedAtLocal = recordedAtLocal.value
    draftUsers.value = target.users.map((user) => ({ ...user }))
    draftTeamScores.value = { ...target.teamScores }
    modalDialogRef.value?.open()
    void nextTick(() => fieldsRef.value?.focusTitle())
  }
  const close = () => modalDialogRef.value?.close()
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
    const recordedAt =
      recordedAtLocal.value !== initialRecordedAtLocal && !Number.isNaN(parsedDate.getTime())
        ? parsedDate.toISOString()
        : record.value.recordedAt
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
