<!-- src/ui/bot/CommentBubble/components/bubble/Left.vue -->
<!-- レフト: キャラを左、吹き出しを右に並べる(画面左下) -->
<template>
  <div class="absolute bottom-0 left-0 flex items-end gap-6 p-8">
    <ShownImage :shown="shown" :size="settings.characterSize" />

    <div class="w-105 mb-4">
      <CommentDisplay
        :displayed-comments="displayedComments.slice(0, 1)"
        :remove-comment="removeComment"
        :motion="settings.enterMotion"
        :leave-motion="settings.leaveMotion"
        auto-height
        align="start"
        arrow="left"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { CommentBubbleComponentProps } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import CommentDisplay from './CommentDisplay.vue'
  import ShownImage from '@/ui/bot/CommentBubble/components/ShownImage.vue'

  defineProps<CommentBubbleComponentProps>()
</script>
