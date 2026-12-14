<!-- src/ui/bot/CommentBubble/components/mini/MiniLeft.vue -->
<!-- ミニ・レフト: キャラを左、小さなフキダシを右に並べる(画面左下) -->
<template>
  <div class="absolute bottom-0 left-0 flex items-end gap-4 p-6">
    <ShownImage :shown="shown" :size="settings.characterSize" />

    <div class="mb-2">
      <MiniDisplay
        :displayed-comments="displayedComments"
        :remove-comment="removeComment"
        :motion="settings.bubbleMotion"
        align="start"
        arrow="left"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
  import type { CommentBubbleComponentProps } from '@/ui/bot/CommentBubble/CommentBubbleRegistry'
  import MiniDisplay from './MiniDisplay.vue'
  import ShownImage from '@/ui/bot/CommentBubble/parts/ShownImage.vue'

  defineProps<CommentBubbleComponentProps>()
</script>
