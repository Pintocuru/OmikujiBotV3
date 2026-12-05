<!-- src/console/control/UsersConsole/components/UserSearchBar.vue -->
<template>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <input
      v-model="query"
      type="search"
      :placeholder="usersMessages.toolbox.searchPlaceholder"
      class="input input-sm input-bordered w-48"
    />
    <span class="text-xs opacity-60">{{ usersMessages.toolbox.userCount(shown, total) }}</span>
  </div>
</template>

<script setup lang="ts">
  import { usersMessages } from '../maps/UsersMessageMap'

  defineProps<{
    shown: number
    total: number
  }>()

  const query = defineModel<string>('query', { required: true })
</script>
