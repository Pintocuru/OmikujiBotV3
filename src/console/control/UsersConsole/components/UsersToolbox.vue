<!-- src/console/control/UsersConsole/components/UsersToolbox.vue -->
<!-- ツールボックス: 検索・並び替え・チームでの絞り込み・加減する点 / チーム設定 (チームの数・チーム名。たたんでおく) -->
<template>
  <div class="flex flex-col gap-3">
    <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
      <!-- 名前検索ボックス -->
      <input
        v-model="query"
        type="search"
        :placeholder="usersMessages.toolbox.searchPlaceholder"
        class="input input-sm input-bordered"
      />

      <!-- ソート -->
      <div class="flex gap-1" role="group">
        <button
          v-for="(label, key) in userSortLabels"
          :key="key"
          type="button"
          class="badge cursor-pointer"
          :class="{ 'badge-primary': sortKey === key }"
          @click="sortKey = key"
        >
          {{ label }}
        </button>
      </div>

      <!-- チームごとの絞り込み -->
      <select v-if="teams.length > 0" v-model="teamFilter" class="select select-sm">
        <option value="all">{{ usersMessages.toolbox.filterAll }}</option>
        <option value="none">{{ usersMessages.toolbox.filterNone }}</option>
        <option v-for="team in teams" :key="team" :value="team">{{ teamLabel(team) }}</option>
      </select>

      <span class="text-sm opacity-60">{{ usersMessages.toolbox.userCount(visibleCount, totalCount) }}</span>
    </div>

    <!-- チーム設定 (チームの数・名前)。たまにしか触らないので、たたんでおく -->
    <details class="rounded-box bg-base-200 px-3 py-1">
      <summary class="cursor-pointer py-1 text-sm">
        {{ usersMessages.toolbox.teamSettings }}
        <span class="opacity-60">({{ teamCount === 0 ? usersMessages.toolbox.teamNone : teamCount }})</span>
      </summary>
      <div class="flex flex-wrap items-center gap-4 pb-2 pt-1">
        <span class="text-sm">{{ usersMessages.toolbox.team }}</span>
        <div class="w-full max-w-xs">
          <input type="range" class="range range-sm" min="0" max="8" step="1" v-model.number="teamCount" />
          <div class="mt-2 flex justify-between px-2.5 text-xs">
            <span>{{ usersMessages.toolbox.teamNone }}</span>
            <span v-for="n in 8" :key="n">{{ n }}</span>
          </div>
        </div>

        <!-- チーム名の編集 (ダイアログを開く) -->
        <div v-if="teams.length > 0" class="tooltip tooltip-top" :data-tip="usersMessages.toolbox.teamNameEditTitle">
          <button
            class="btn btn-ghost btn-xs btn-square"
            :aria-label="usersMessages.toolbox.teamNameEditTitle"
            @click="emit('editTeamNames')"
          >
            <Pencil class="w-3 h-3" />
          </button>
        </div>
      </div>
    </details>
  </div>
</template>

<script setup lang="ts">
  import type { TeamCountType, TeamFilter, UserSortKey } from '@/console/types'
  import type { DaisyUIColorType } from '@/types/core'
  import { userSortLabels } from '../maps/UserSortMap'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { Pencil } from '@lucide/vue'
  import { SCORE_STEPS } from '../scripts/usersConsole'

  defineProps<{
    teams: readonly DaisyUIColorType[]
    teamLabel: (team: DaisyUIColorType) => string
    visibleCount: number
    totalCount: number
  }>()
  const query = defineModel<string>('query', { required: true })
  const sortKey = defineModel<UserSortKey>('sortKey', { required: true })
  const teamFilter = defineModel<TeamFilter>('teamFilter', { required: true })
  const teamCount = defineModel<TeamCountType>('teamCount', { required: true })
  const scoreStep = defineModel<number>('scoreStep', { required: true })
  const scoreSteps = SCORE_STEPS
  const emit = defineEmits<{ editTeamNames: [] }>()
</script>
