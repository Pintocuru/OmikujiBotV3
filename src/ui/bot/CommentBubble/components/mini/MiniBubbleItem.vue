<!-- src/ui/bot/CommentBubble/components/mini/MiniBubbleItem.vue -->
<!-- ミニ用の小さなフキダシ。名前とメッセージ、矢印(キャラの側を指す)だけを持つ -->
<template>
  <div
    class="relative transparent-bg inline-block max-w-72 min-w-24 rounded-lg px-3 pt-4 pb-2"
    :style="bubbleStyle"
  >
    <!-- 名前表示(アクセント色のドットを添える) -->
    <div v-if="botName" class="mb-0.5 flex items-center gap-1.5 text-xs font-bold" :style="{ color: color.name }">
      <span class="size-2 shrink-0 rounded-full" :style="{ backgroundColor: color.accent }" />
      {{ botName }}
    </div>

    <!-- コメント内容（HTML を描画） -->
    <div class="wrap-break-word text-base leading-snug" :style="{ color: color.text }" v-html="message" />

    <!-- 吹き出しの矢印 -->
    <div :class="arrow.class" :style="arrow.style" />
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { CharacterColorSchema, CharacterColorType } from '@/types/OmikujiData/'

  const props = withDefaults(
    defineProps<{
      botName: string | null
      message: string
      color?: CharacterColorType
      arrowDirection?: 'left' | 'right' // 矢印の向き(left=フキダシの左側に出て左を指す)
    }>(),
    {
      color: () => CharacterColorSchema.parse({}),
      arrowDirection: 'left',
    }
  )

  // 背景色と、上辺のアクセント帯(矢印は左右にしか出ないので、上辺なら干渉しない)
  const bubbleStyle = computed(() => ({
    backgroundColor: props.color.background,
    '--bubble-bg': props.color.background,
    boxShadow: `inset 0 4px 0 0 ${props.color.accent}`,
  }))

  // 矢印(向きごとのクラスと、フキダシの色を付ける border の辺(矢印の向きと逆側))
  const ARROWS = {
    left: {
      class: '-left-3 top-1/2 -translate-y-1/2 border-y-[10px] border-r-[12px] border-y-transparent',
      colorProp: 'borderRightColor',
    },
    right: {
      class: '-right-3 top-1/2 -translate-y-1/2 border-y-[10px] border-l-[12px] border-y-transparent',
      colorProp: 'borderLeftColor',
    },
  } as const

  const arrow = computed(() => {
    const { class: classes, colorProp } = ARROWS[props.arrowDirection]
    return { class: `absolute w-0 h-0 ${classes}`, style: { [colorProp]: 'var(--bubble-bg)' } }
  })
</script>
