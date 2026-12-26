<!-- src/editor/parts/RangeSlider.vue -->
<!-- 2つまみの範囲スライダー(DaisyUI の range は1つまみだけのため自作)。
     native の range を2枚重ね、つまみだけ操作可能にする -->
<template>
  <div class="relative flex h-6 items-center text-primary" :class="{ 'opacity-50': dimmed }">
    <!-- トラックと選択範囲 -->
    <div class="absolute h-1.5 w-full rounded-full bg-base-300" />
    <div class="absolute h-1.5 rounded-full bg-primary" :style="fillStyle" />

    <input
      type="range"
      class="range-slider-input absolute w-full"
      :class="frontThumb === 'min' ? 'z-20' : 'z-10'"
      :min="min"
      :max="max"
      :step="step"
      :value="minValue"
      :aria-label="minLabel"
      @pointerdown="lastTouched = 'min'"
      @input="onMinInput"
    />
    <input
      type="range"
      class="range-slider-input absolute w-full"
      :class="frontThumb === 'max' ? 'z-20' : 'z-10'"
      :min="min"
      :max="max"
      :step="step"
      :value="maxValue"
      :aria-label="maxLabel"
      @pointerdown="lastTouched = 'max'"
      @input="onMaxInput"
    />
  </div>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'

  const props = withDefaults(
    defineProps<{
      minValue: number
      maxValue: number
      min?: number
      max?: number
      step?: number
      /** 未設定(既定値表示)のときなど、薄く見せる */
      dimmed?: boolean
      minLabel?: string
      maxLabel?: string
    }>(),
    { min: 0, max: 100, step: 1, dimmed: false }
  )

  const emit = defineEmits<{
    'update:minValue': [value: number]
    'update:maxValue': [value: number]
  }>()

  // 最後に触ったつまみを前面にする。未操作で重なっている場合は、
  // 動かせる方向のつまみを前面にする(右端では min、左端では max)
  const lastTouched = ref<'min' | 'max' | null>(null)
  const frontThumb = computed<'min' | 'max'>(() => {
    if (lastTouched.value) return lastTouched.value
    if (props.minValue === props.maxValue) return props.minValue > (props.min + props.max) / 2 ? 'min' : 'max'
    return 'max'
  })

  const percent = (value: number) => ((value - props.min) / (props.max - props.min)) * 100
  const fillStyle = computed(() => ({
    left: `${percent(props.minValue)}%`,
    width: `${percent(props.maxValue) - percent(props.minValue)}%`,
  }))

  // 交差しないよう、相手の現在値でクランプする
  const onMinInput = (e: Event) => {
    lastTouched.value = 'min'
    emit('update:minValue', Math.min(Number((e.target as HTMLInputElement).value), props.maxValue))
  }
  const onMaxInput = (e: Event) => {
    lastTouched.value = 'max'
    emit('update:maxValue', Math.max(Number((e.target as HTMLInputElement).value), props.minValue))
  }
</script>

<style scoped>
  /* トラックは自前の div で描くので、input 自体は透明にしてつまみだけ操作可能にする */
  .range-slider-input {
    appearance: none;
    -webkit-appearance: none;
    background: transparent;
    pointer-events: none;
    height: 1.5rem;
    margin: 0;
  }
  .range-slider-input::-webkit-slider-runnable-track {
    background: transparent;
  }
  .range-slider-input::-webkit-slider-thumb {
    appearance: none;
    -webkit-appearance: none;
    pointer-events: auto;
    width: 1rem;
    height: 1rem;
    border-radius: 9999px;
    background: currentColor;
    border: 2px solid var(--color-base-100, #fff);
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.3);
    cursor: pointer;
  }
  .range-slider-input::-moz-range-track {
    background: transparent;
  }
  .range-slider-input::-moz-range-thumb {
    pointer-events: auto;
    width: 0.75rem;
    height: 0.75rem;
    border-radius: 9999px;
    background: currentColor;
    border: 2px solid var(--color-base-100, #fff);
    box-shadow: 0 1px 3px rgb(0 0 0 / 0.3);
    cursor: pointer;
  }
</style>
