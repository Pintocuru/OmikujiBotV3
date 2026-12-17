<!-- src/ui/bot/CommentBubble/components/mini/MiniDisplay.vue -->
<!-- 最新の 1 件だけを表示する。新しいコメントが来たら即置き換える -->
<template>
  <div v-for="item in latest" :key="item.id" class="flex" :class="ALIGN_CLASS[align]">
    <MotionWrapper
      v-model:visible="item.display.visible"
      :motion="motion"
      :leave-motion="motion"
      :auto-hide="false"
      @after-leave="() => removeComment(item.id)"
    >
      <MiniBubbleItem
        :message="item.bubble.message"
        :color="previewColor ?? getCharacterColor(item.bubble.characterKey) ?? undefined"
        :arrow-direction="arrow"
        :arrow-offset="arrowOffset"
      />
    </MotionWrapper>
  </div>
</template>

<script setup lang="ts">
  import { computed, inject } from 'vue'
  import { EnterMotionType } from '@/types/OmikujiData'
  import type { DisplayedBotMessage } from '@/ui/common/useBotDisplay'
  import { useAppCharacters } from '@/ui/common/useAppCharacters'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import { previewColorKey } from '@/ui/bot/CommentBubble/parts/previewColor'
  import MiniBubbleItem from './MiniBubbleItem.vue'

  const props = withDefaults(
    defineProps<{
      displayedComments: DisplayedBotMessage[]
      removeComment: (id: string) => void
      motion?: EnterMotionType
      align?: 'start' | 'end'
      arrow?: 'left' | 'right'
      arrowOffset?: number
    }>(),
    {
      removeComment: () => undefined,
      motion: 'slideUp',
      align: 'start',
      arrow: 'left',
      arrowOffset: 64,
    }
  )

  const ALIGN_CLASS = { start: 'justify-start', end: 'justify-end' } as const
  const latest = computed(() => props.displayedComments.slice(0, 1))

  const { getCharacterColor } = useAppCharacters()
  const previewColor = inject(previewColorKey, null)
</script>
