<!-- src/ui/bot/CommentBubble/components/mini/MiniRight.vue -->
<!-- ミニ・ライト: キャラの上に吹き出しを表示する(画面右下) -->
<template>
  <div class="absolute bottom-0 right-0 flex flex-col items-end p-6">
    <MiniDisplay
      :displayed-comments="displayedComments"
      :remove-comment="removeComment"
      :motion="settings.enterMotion"
      :leave-motion="settings.leaveMotion"
      :arrow-offset="settings.characterSize / 2"
      align="end"
      arrow="right"
    />
    <ShownImage :shown="shown" :size="settings.characterSize" />
  </div>
</template>

<script setup lang="ts">
  import type { CommentBubbleComponentProps } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import MiniDisplay from './MiniDisplay.vue'
  import ShownImage from '@/ui/bot/CommentBubble/components/ShownImage.vue'

  defineProps<CommentBubbleComponentProps>()
</script>
