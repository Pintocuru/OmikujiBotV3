<!-- src/ui/bot/CommentBubble/components/mini/MiniRight.vue -->
<!-- ミニ・ライト: キャラを右、小さなフキダシを左に並べる(画面右下) -->
<template>
  <div class="absolute bottom-0 right-0 flex flex-row-reverse items-end gap-4 p-6">
    <ShownImage :shown="shown" :size="settings.characterSize" />

    <div class="mb-2">
      <MiniDisplay
        :displayed-comments="displayedComments"
        :remove-comment="removeComment"
        :motion="settings.bubbleMotion"
        align="end"
        arrow="right"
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
