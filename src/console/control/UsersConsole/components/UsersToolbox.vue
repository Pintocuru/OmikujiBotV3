<!-- src/console/control/UsersConsole/components/UsersToolbox.vue -->
<!-- ツールボックス: 名前検索・並び替え・加減する点 -->
<template>
  <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
    <input
      v-model="query"
      type="search"
      :placeholder="usersMessages.toolbox.searchPlaceholder"
      class="input input-sm input-bordered"
    />

    <div class="flex gap-1" role="group">
      <button
        v-for="(label, key) in userSortLabels"
        :key="key"
        type="button"
        class="badge cursor-pointer"
        :class="{ 'badge-primary': sortKey === key }"
        @click="sortKey = key"
      >{{ label }}</button>
    </div>

    <label class="flex items-center gap-2 text-sm">
      <span>{{ usersMessages.toolbox.scoreStep }}</span>
      <select v-model.number="scoreStep" class="select select-sm w-20">
        <option v-for="step in scoreSteps" :key="step" :value="step">{{ step }}</option>
      </select>
    </label>

    <span class="text-sm opacity-60">{{ usersMessages.toolbox.userCount(visibleCount, totalCount) }}</span>
    <button type="button" class="btn btn-ghost btn-xs" @click="emit('editTeamSettings')">{{ usersMessages.toolbox.teamSettings }}</button>
  </div>
</template>

<script setup lang="ts">
  import type { UserSortKey } from '@/console/types'
  import { userSortLabels } from '../maps/UserSortMap'
  import { usersMessages } from '../maps/UsersMessageMap'
  import { SCORE_STEPS } from '../scripts/usersConsole'

  defineProps<{ visibleCount: number; totalCount: number }>()
  const emit = defineEmits<{ editTeamSettings: [] }>()
  const query = defineModel<string>('query', { required: true })
  const sortKey = defineModel<UserSortKey>('sortKey', { required: true })
  const scoreStep = defineModel<number>('scoreStep', { required: true })
  const scoreSteps = SCORE_STEPS
</script>
