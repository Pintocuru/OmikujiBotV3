<!-- src/ui/bot/CommentBubble/components/mini/MiniBubbleItem.vue -->
<!-- ミニ用の吹き出し。本文のみを表示し、下向きの三角でキャラを指す -->
<template>
  <div class="relative inline-block min-w-24 max-w-xs rounded-xl border border-base-content/30 px-3 py-2 shadow-md"
    :style="bubbleStyle"
  >
    <!-- コメント内容（HTML を描画） -->
    <div class="line-clamp-2 wrap-break-word text-xl font-bold leading-snug" :style="{ color: color.text }" v-html="message" />

    <!-- キャラクターの中央を指す矢印 -->
    <div class="absolute bottom-[-12px] h-0 w-0 border-x-[10px] border-t-[12px] border-x-transparent"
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
    backgroundColor: props.color.background,
  }))

  const arrow = computed(() => ({
    class: props.arrowDirection === 'left' ? 'left-0' : 'right-0',
    style: {
      [props.arrowDirection]: `${props.arrowOffset}px`,
      borderTopColor: props.color.background,
      transform: 'translateX(50%)',
      ...(props.arrowDirection === 'right' ? { transform: 'translateX(-50%)' } : {}),
    },
  }))
</script>
