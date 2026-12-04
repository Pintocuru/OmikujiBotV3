<!-- src/console/control/UsersConsole/components/UserStatsResetControls.vue -->
<template>
  <div class="flex flex-wrap items-center gap-2 rounded-box bg-base-200 p-3">
    <span class="text-sm font-bold">{{ usersMessages.resetScopes.title }}</span>
    <button class="btn btn-sm btn-primary" @click="emit('record')">
      {{ usersMessages.scoreRecord.button }}
    </button>
    <button class="btn btn-sm btn-outline" @click="confirmReset('score')">
      {{ usersMessages.resetScopes.score }}
    </button>
    <button class="btn btn-sm btn-outline" @click="confirmReset('management')">
      {{ usersMessages.resetScopes.management }}
    </button>
    <button class="btn btn-sm btn-outline btn-warning" @click="confirmAwardsReset">
      {{ usersMessages.resetScopes.awards }}
    </button>
  </div>
</template>

<script setup lang="ts">
  import { dialog } from '@/common/Dialog/dialogState'
  import type { UserStatsResetScopeType } from '@/types/api'
  import { usersMessages } from '../maps/UsersMessageMap'

  const emit = defineEmits<{ reset: [scope: UserStatsResetScopeType]; record: [] }>()

  const confirmReset = async (scope: 'score' | 'management') => {
    const confirmed = await dialog.confirm({
      tone: 'warning',
      title: usersMessages.resetScopes.confirmTitle,
      text: usersMessages.resetScopes.confirmText[scope],
      confirmLabel: usersMessages.resetScopes.confirmButton,
    })
    if (confirmed) emit('reset', scope)
  }

  const confirmAwardsReset = async () => {
    const first = await dialog.confirm({
      tone: 'warning',
      title: usersMessages.resetScopes.awardsFirstTitle,
      text: usersMessages.resetScopes.awardsFirstText,
      confirmLabel: usersMessages.resetScopes.nextButton,
    })
    if (!first) return

    const second = await dialog.confirm({
      tone: 'warning',
      title: usersMessages.resetScopes.awardsFinalTitle,
      text: usersMessages.resetScopes.awardsFinalText,
      confirmLabel: usersMessages.resetScopes.deleteButton,
    })
    if (second) emit('reset', 'awards')
  }
</script>
