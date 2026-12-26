<!-- src/editor/assets/characters/components/image/EmotionAnimationEditor.vue -->
<template>
  <div class="space-y-3">
    <div class="text-xs font-medium text-base-content/60 mb-1">{{ t('characterImage.animation.title') }}</div>

    <!-- プレビュー -->
    <div class="flex justify-center bg-base-200 rounded p-3">
      <ImagePreview :key="previewKey" :layers="src" :width="192" :animation="current" />
    </div>

    <!-- タイプ選択 -->
    <div>
      <MotionPicker
        :model-value="current.type"
        :title="t('characterImage.animation.title')"
        :categories="loopMotionCategories(t)"
        @update:model-value="update({ type: $event as LoopMotionType })"
      />
    </div>

    <!-- アニメーション速度(秒) -->
    <template v-if="current.type !== 'none'">
      <div class="space-y-1">
        <div class="flex justify-between">
          <label class="text-xs text-base-content/60">{{
            t('uiSettings.slots.characterStage.motionDuration.title')
          }}</label>
          <span class="text-xs font-mono">{{ current.durationSeconds }}s</span>
        </div>
        <input
          type="range"
          class="range range-xs range-primary"
          min="0.4"
          max="5"
          step="0.2"
          :value="current.durationSeconds"
          @input="update({ durationSeconds: Number(($event.target as HTMLInputElement).value) })"
        />
      </div>

      <div class="flex items-center gap-2">
        <input
          type="checkbox"
          class="toggle toggle-xs toggle-primary"
          :checked="current.loop"
          @change="update({ loop: ($event.target as HTMLInputElement).checked })"
        />
        <label class="text-xs text-base-content/60">
          {{ t('characterImage.animation.loop') }}
        </label>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import type { CharacterAnimationType, LoopMotionType } from '@/types/OmikujiData'
  import ImagePreview from '@/common/LayerImage/ImagePreview.vue'
  import MotionPicker from '@/editor/parts/MotionPicker.vue'
  import { loopMotionCategories } from '@/editor/parts/motionPickerOptions'

  const { t } = useI18n()

  const props = defineProps<{
    /** どの感情のアニメーションか（プレビューの再マウントに使用） */
    emotionKey: string
    src: string[]
    animation: CharacterAnimationType | undefined
  }>()

  const emit = defineEmits<{
    'update:animation': [animation: CharacterAnimationType | undefined]
  }>()

  // ドラフトは親が持つので、ここでは既定値を補うだけ
  const current = computed<CharacterAnimationType>(() => ({
    type: 'none',
    durationSeconds: 1.5,
    loop: true,
    ...props.animation,
  }))

  const update = (patch: Partial<CharacterAnimationType>) => {
    const next = { ...current.value, ...patch }
    emit('update:animation', next.type === 'none' ? undefined : next)
  }

  // プレビュー用の key: 感情・type・durationSeconds・loop が変わったら再マウント
  const previewKey = computed(
    () => `${props.emotionKey}-${current.value.type}-${current.value.durationSeconds}-${current.value.loop}`
  )
</script>
