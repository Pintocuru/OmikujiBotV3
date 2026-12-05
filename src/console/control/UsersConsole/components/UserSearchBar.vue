<!-- src/console/control/UsersConsole/components/UserSearchBar.vue -->
<template>
  <div class="flex flex-wrap items-center justify-between gap-2">
    <label class="input input-sm input-bordered flex w-48 items-center gap-2">
      <Search class="h-4 w-4 shrink-0 opacity-60" aria-hidden="true" />
      <input v-model="query" type="search" class="grow" :aria-label="t('usersConsole.toolbox.searchLabel')" />
    </label>
    <span class="inline-flex items-center gap-1 text-xs opacity-60">
      <Users class="h-3.5 w-3.5" aria-hidden="true" />
      {{ shown }} / {{ total }}
    </span>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { Search, Users } from '@lucide/vue'

  const { t } = useI18n()

  defineProps<{
    shown: number
    total: number
  }>()

  const query = defineModel<string>('query', { required: true })
</script>
