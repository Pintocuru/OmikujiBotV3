<!-- src/editor/parts/MotionPicker.vue -->
<!-- 登場・退場モーションの選択(15種あるため、ボタン→ポップアップの格子選択にする) -->
<template>
  <button type="button" class="btn w-full max-w-xs justify-between" @click="open = true">
    <span class="flex items-center gap-2">
      <component :is="currentIcon" class="h-5 w-5" />
      {{ currentLabel }}
    </span>
    <ChevronDown class="h-4 w-4 opacity-60" />
  </button>

  <BaseDialog v-model:open="open" :title="title" icon="Sparkles" size="3xl">
    <div class="space-y-4">
      <!-- 空値の選択肢(登場と同じ / 既定値など。呼び出し側が文言を渡したときだけ) -->
      <button
        v-if="emptyLabel"
        type="button"
        class="flex w-full items-center gap-2 rounded-md border p-3 text-left transition"
        :class="
          modelValue === ''
            ? 'border-primary bg-primary text-primary-content'
            : 'border-base-300 hover:border-primary'
        "
        @click="select('')"
      >
        <Equal class="h-5 w-5 shrink-0" />
        <span class="text-sm font-medium">{{ emptyLabel }}</span>
      </button>

      <div v-for="category in motionCategories" :key="category.key">
        <p class="mb-2 text-sm font-medium opacity-70">
          {{ t(`uiSettings.common.motionCategories.${category.key}`) }}
        </p>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            v-for="key in category.motions"
            :key="key"
            type="button"
            class="flex items-center gap-2 rounded-md border p-3 text-left transition"
            :class="
              modelValue === key
                ? 'border-primary bg-primary text-primary-content'
                : 'border-base-300 hover:border-primary'
            "
            @click="select(key)"
          >
            <component :is="motionIcons[key]" class="h-5 w-5 shrink-0" />
            <span class="text-sm font-medium">{{ t(`mapText.enterMotion.${key}.label`) }}</span>
          </button>
        </div>
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
  import { computed, ref, type Component } from 'vue'
  import { useI18n } from 'vue-i18n'
  import {
    ArrowDown,
    ArrowDownFromLine,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    ArrowUpFromLine,
    Ban,
    Blend,
    ChevronDown,
    ChevronsDown,
    ChevronsUp,
    Equal,
    FlipHorizontal2,
    FlipVertical2,
    RotateCw,
    Volleyball,
    ZoomIn,
  } from '@lucide/vue'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import type { EnterMotionType } from '@/types/OmikujiData'

  const props = defineProps<{
    /** 選択中のモーション。空文字は「登場と同じ」「既定値」などの空値 */
    modelValue: string
    /** ダイアログのタイトル(登場モーション / 退場モーション) */
    title: string
    /** 空値の選択肢の文言。渡したときだけ空値の選択肢を出す */
    emptyLabel?: string
  }>()

  const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

  const { t } = useI18n()
  const open = ref(false)

  const motionIcons: Record<EnterMotionType, Component> = {
    none: Ban,
    slideUp: ArrowUp,
    slideDown: ArrowDown,
    slideLeft: ArrowLeft,
    slideRight: ArrowRight,
    flipInY: FlipHorizontal2,
    flipX: FlipVertical2,
    rotateIn: RotateCw,
    zoomIn: ZoomIn,
    zoomInUp: ArrowUpFromLine,
    zoomInDown: ArrowDownFromLine,
    backInUp: ChevronsUp,
    backInDown: ChevronsDown,
    bounce: Volleyball,
    fade: Blend,
  }

  // EnterMotionMap の分類に合わせる。分類漏れは型で検出する
  const motionCategories = [
    { key: 'slide', motions: ['slideUp', 'slideDown', 'slideLeft', 'slideRight'] },
    { key: 'flip', motions: ['flipInY', 'flipX', 'rotateIn'] },
    { key: 'zoom', motions: ['zoomIn', 'zoomInUp', 'zoomInDown'] },
    { key: 'bounce', motions: ['backInUp', 'backInDown', 'bounce'] },
    { key: 'other', motions: ['fade', 'none'] },
  ] as const satisfies readonly { key: string; motions: readonly EnterMotionType[] }[]

  type CategorizedMotion = (typeof motionCategories)[number]['motions'][number]
  const _allMotionsCategorized: Record<Exclude<EnterMotionType, CategorizedMotion>, never> = {}

  const isMotion = (value: string): value is EnterMotionType => value in motionIcons
  const currentIcon = computed(() => (isMotion(props.modelValue) ? motionIcons[props.modelValue] : Equal))
  const currentLabel = computed(() =>
    isMotion(props.modelValue) ? t(`mapText.enterMotion.${props.modelValue}.label`) : (props.emptyLabel ?? '')
  )

  const select = (value: string) => {
    emit('update:modelValue', value)
    open.value = false
  }
</script>
