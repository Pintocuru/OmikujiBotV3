<!-- src/ui/bot/CommentBubble/components/mini/MiniBubbleItem.vue -->
<!-- ミニ用の吹き出し。本文のみを表示し、下向きの三角でキャラを指す -->
<template>
  <div class="relative inline-block min-w-24 max-w-xs rounded-4xl border-2 px-4 py-2 shadow-md" :style="bubbleStyle">
    <!-- ぷっくりツヤ -->
    <span class="bubble-gloss" />
    <!-- コメント内容（HTML を描画） -->
    <div
      class="line-clamp-2 wrap-break-word text-xl font-bold leading-snug"
      :style="{ color: color.text }"
      v-html="message"
    />

    <!-- キャラクターの中央を指す矢印 -->
    <div
      class="absolute -bottom-3 h-0 w-0 border-x-10 border-t-12 border-x-transparent"
      :class="arrow.class"
      :style="arrow.style"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { CharacterColorSchema, CharacterColorType } from '@/types/OmikujiData/'

  const props = withDefaults(
    defineProps<{
      message: string
      color?: CharacterColorType
      arrowDirection?: 'left' | 'right'
      arrowOffset?: number
    }>(),
    {
      color: () => CharacterColorSchema.parse({}),
      arrowDirection: 'left',
      arrowOffset: 64,
    }
  )

  const bubbleStyle = computed(() => ({
    borderColor: props.color.accent,
    backgroundColor: props.color.background,
  }))

  const arrow = computed(() => ({
    class: props.arrowDirection === 'left' ? 'left-0' : 'right-0',
    style: {
      [props.arrowDirection]: `${props.arrowOffset}px`,
      borderTopColor: props.color.background,
      transform: props.arrowDirection === 'left' ? 'translateX(-50%)' : 'translateX(50%)',
    },
  }))
</script>

<style scoped>
  .bubble-gloss {
    position: absolute;
    top: 5%;
    left: 5%;
    width: 90%;
    height: 45%;
    border-radius: 9999px;
    background: linear-gradient(to bottom, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0));
    pointer-events: none;
  }
</style>
