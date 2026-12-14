<!-- src/ui/comment/UserComment/UserComment.vue -->
<!-- コンポーネントの source に応じて、反応コメント＋結果、または全コメントを表示する -->
<template>
  <UserCommentSelector :settings="settings" :entries="entries" :fontFamily="appStore.data.ui.fontFamily" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { UserCommentSchema } from '@/types/ui/comment/UserCommentSchema'
  import { useAppStore } from '@/generator/stores/useAppStore'
  import { useFilteredBotMessages } from '@/ui/common/useFilteredBotMessages'
  import UserCommentSelector from './UserCommentSelector.vue'
  import { getUserCommentComponent } from './UserCommentRegistry'
  import { buildAllCommentEntries, buildEntries } from './scripts/userCommentEntries'

  const appStore = useAppStore()
  const settings = computed(() => UserCommentSchema.parse(appStore.data.ui?.settings?.userComment ?? {}))
  const { messages } = useFilteredBotMessages('userComment', { userIconSize: 6 })
  const { userStatsSync, recentComments } = appStore
  const entries = computed(() => {
    const lookup = (userId: string) => userStatsSync.getRecord(userId)
    if (getUserCommentComponent(settings.value.component)?.source === 'allComments') {
      return buildAllCommentEntries(recentComments.getAll(), settings.value.tagKeys, lookup)
    }
    return buildEntries(messages.value, settings.value.tagKeys, lookup)
  })
</script>
