<!-- src/ui/bot/CharacterStage/CharacterStageLayer.vue -->
<template>
  <!-- 位置決め用の枠(アニメーションの transform と分けるため、MotionWrapper の外に置く) -->
  <div
    v-for="item in items"
    :key="item.id"
    class="absolute"
    :style="{ left: `${item.x}%`, top: `${item.y}%`, transform: anchorTransform(item.anchor), zIndex: item.z }"
  >
    <MotionWrapper
      v-model:visible="item.display.visible"
      :motion="item.enterMotion"
      :leave-motion="item.leaveMotion"
      :duration="item.motionDuration"
      :auto-hide="false"
      @after-leave="() => emit('remove', item.id)"
    >
      <!-- size だと正方形の枠になり、縦長・横長の画像は枠内で中央寄せされて隅に付かない。幅だけ指定し、高さは画像の縦横比に任せる -->
      <LayerImage :layers="item.layers" :width="item.size" height="auto" :animation="item.animation" :muted="muted" />
    </MotionWrapper>
  </div>
</template>

<script setup lang="ts">
  import LayerImage from '@/common/LayerImage/LayerImage.vue'
  import MotionWrapper from '@/ui/common/MotionVariants/MotionWrapper.vue'
  import type { StageAnchorType } from '@/types/ui'
  import type { StageItem } from './types'

  // 基準点(anchor)を left/top の位置に合わせるための移動量(%)
  const ANCHOR_SHIFT: Record<StageAnchorType, [number, number]> = {
    topLeft: [0, 0],
    top: [-50, 0],
    topRight: [-100, 0],
    left: [0, -50],
    center: [-50, -50],
    right: [-100, -50],
    bottomLeft: [0, -100],
    bottom: [-50, -100],
    bottomRight: [-100, -100],
  }
  const anchorTransform = (anchor: StageAnchorType) => {
    const [x, y] = ANCHOR_SHIFT[anchor]
    return `translate(${x}%, ${y}%)`
  }

  // 親(position: relative の枠)を基準に並べる。本番は画面全体、エディターはプレビュー枠
  withDefaults(
    defineProps<{
      items: StageItem[]
      muted?: boolean
    }>(),
    {
      muted: true,
    }
  )
  const emit = defineEmits<{ remove: [id: string] }>()
</script>
