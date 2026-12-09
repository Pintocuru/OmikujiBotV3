<!-- src/ui/comment/UserComment/UserComment.vue -->
<!-- おみくじが反応したコメントと、その結果をレス風に並べて表示する -->
<template>
  <UserCommentSelector :settings="settings" :entries="entries" :fontFamily="appStore.data.ui.fontFamily" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { UserCommentSchema } from '@/types/ui/comment/UserCommentSchema'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useFilteredBotMessages } from '@/ui/common/useFilteredBotMessages'
  import UserCommentSelector from './UserCommentSelector.vue'
  import { buildEntries } from './scripts/userCommentEntries'

  const appStore = useAppStore()
  const settings = computed(() => UserCommentSchema.parse(appStore.data.ui?.settings?.userComment ?? {}))
  const { messages } = useFilteredBotMessages('userComment', { userIconSize: 6 })
  const { userStatsSync } = appStore
  const entries = computed(() =>
    buildEntries(messages.value, settings.value, (userId) => userStatsSync.getRecord(userId))
  )
</script>
