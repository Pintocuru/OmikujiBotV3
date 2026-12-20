<!-- src/common/LayerImage/MediaLayer.vue -->
<template>
  <video
    v-if="isVideo"
    :src="src"
    autoplay
    :muted="muted"
    loop
    playsinline
    class="object-contain w-full h-full"
    @error="emit('error')"
  />
  <img v-else :src="src" alt="" class="object-contain w-full h-full" @error="emit('error')" />
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { isVideoPath } from './mediaPath'

  const props = withDefaults(
    defineProps<{
      src: string
      muted?: boolean
    }>(),
    {
      muted: true,
    }
  )
  const emit = defineEmits<{
    error: []
  }>()

  const isVideo = computed(() => isVideoPath(props.src))
</script>
