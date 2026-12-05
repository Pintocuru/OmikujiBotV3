<!-- src/console/control/UsersConsole/components/TeamNameDialog.vue -->
<!-- チーム数とチーム名をまとめて編集するダイアログ -->
<template>
  <ModalDialog ref="modalDialogRef" :title="usersMessages.teamNameDialog.title" size="sm">
    <p class="py-2 text-xs opacity-60">{{ usersMessages.teamNameDialog.description }}</p>

    <section class="mb-4">
      <label class="mb-2 flex items-center justify-between text-sm font-semibold">
        <Flag class="h-4 w-4" aria-hidden="true" />
        <span>{{ draftTeamCount === 0 ? NO_TEAM_MARK : draftTeamCount }}</span>
      </label>
      <input
        type="range"
        class="range range-sm"
        min="0"
        max="8"
        step="1"
        v-model.number="draftTeamCount"
        :aria-label="usersMessages.teamNameDialog.title"
      />
      <div class="mt-1 flex justify-between px-1 text-xs opacity-60">
        <span>{{ NO_TEAM_MARK }}</span>
        <span v-for="n in 8" :key="n">{{ n }}</span>
      </div>
    </section>

    <ul v-if="dialogTeams.length > 0" class="flex flex-col gap-2">
      <li v-for="team in dialogTeams" :key="team" class="flex items-center gap-2">
        <span class="h-5 w-5 shrink-0 rounded-full" :class="TEAM_STYLE[team].solid" />
        <input
          v-model="draft[team]"
          type="text"
          class="input input-sm input-bordered grow"
          :maxlength="TEAM_NAME_MAX"
          :placeholder="defaultTeamName(team)"
          @keydown.enter="onEnter($event, save)"
        />
      </li>
    </ul>
    <p v-else class="py-2 text-sm opacity-60">{{ NO_TEAM_MARK }}</p>

    <template #actions>
      <button class="btn btn-ghost btn-sm mr-auto" @click="resetDraft">
        {{ usersMessages.teamNameDialog.reset }}
      </button>
      <button class="btn btn-ghost btn-sm" @click="close">{{ dialogMessages.cancel }}</button>
      <button class="btn btn-primary btn-sm" @click="save">{{ dialogMessages.save }}</button>
    </template>
  </ModalDialog>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { Flag } from '@lucide/vue'
  import type { TeamCountType } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { dialogMessages } from '@/console/common/maps/DialogMessageMap'
  import ModalDialog from '@/console/common/components/ModalDialog.vue'
  import { defaultTeamName, TEAM_NAME_MAX } from '@/types/api'
  import { onEnter } from '@/console/common/scripts/imeEnter'
  import { pickTeams, TEAM_STYLE } from '../scripts/usersConsole'
  import { NO_TEAM_MARK } from '../scripts/usersConsoleConstants'

  const props = defineProps<{ teamLabel: (team: DaisyUIColorType) => string; teamCount: TeamCountType }>()
  const draftTeamCount = ref<TeamCountType>(props.teamCount)
  const dialogTeams = computed(() => pickTeams(draftTeamCount.value))
  const emit = defineEmits<{
    save: [settings: { teamCount: TeamCountType; names: Partial<Record<DaisyUIColorType, string>> }]
  }>()

  const modalDialogRef = ref<InstanceType<typeof ModalDialog>>()
  const draft = ref<Partial<Record<DaisyUIColorType, string>>>({})

  const loadDraft = () => {
    draft.value = Object.fromEntries(dialogTeams.value.map((team) => [team, props.teamLabel(team)]))
  }
  const resetDraft = () => {
    draft.value = Object.fromEntries(dialogTeams.value.map((team) => [team, '']))
  }
  const open = () => {
    draftTeamCount.value = props.teamCount
    loadDraft()
    modalDialogRef.value?.open()
  }
  const close = () => modalDialogRef.value?.close()
  const save = () => {
    const names: Partial<Record<DaisyUIColorType, string>> = {}
    for (const team of dialogTeams.value) {
      const value = (draft.value[team] ?? '').trim()
      names[team] = value === defaultTeamName(team) ? '' : value
    }
    emit('save', { teamCount: draftTeamCount.value, names })
    close()
  }

  defineExpose({ open })
</script>
