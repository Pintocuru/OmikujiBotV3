<!-- src/ui/counter/CookieCounter/components/standard/PuniBadge.vue -->
<template>
  <!-- 並べ方: 横並び(折り返しあり) -->
  <div class="flex flex-wrap justify-center gap-3 py-2">
    <div
      v-for="(key, index) in keys"
      :key="key"
      class="puni-badge"
      :style="{ animationDelay: `${index * 0.08}s` }"
    >
      <!-- 増加時に key を変えてバウンスを再生し直す -->
      <div
        :key="`${key}-${bounceTicks[key] ?? 0}`"
        class="puni-body relative w-22 h-22 rounded-full flex flex-col items-center justify-center shadow-lg"
        :class="{ 'puni-bounce': (bounceTicks[key] ?? 0) > 0 }"
        :style="{
          color: pickCounterColor(colors, index).accent,
          backgroundColor: pickCounterColor(colors, index).background,
        }"
      >
        <!-- ぷっくりツヤ -->
        <span class="puni-gloss" />

        <!-- アイコン -->
        <div class="relative text-lg leading-none" :style="{ color: pickCounterColor(colors, index).name }">
          <LabelText :label="getLabel(key)" />
        </div>

        <!-- 数値 -->
        <span
          class="relative font-black leading-none whitespace-nowrap puni-value"
          :class="valueSizeClass(counters[key] ?? 0)"
          :style="{ color: pickCounterColor(colors, index).text }"
        >
          {{ formatCounterValue(counters[key] ?? 0) }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { reactive, ref, toRef, watch } from 'vue'
  import type { CharacterColorType } from '@/types/OmikujiData/'
  import LabelText from '@/ui/counter/CookieCounter/parts/LabelText.vue'
  import { formatCounterValue, pickCounterColor } from '@/ui/counter/CookieCounter/composables/useStreamCounterDisplay'
  import { useLabelResolver } from '@/ui/counter/CookieCounter/composables/useLiverLabelResolver'

  const props = defineProps<{
    keys: string[]
    counters: Record<string, number>
    variableLabels: Record<string, string>
    colors: CharacterColorType[]
  }>()

  // ラベルはアイコン表示
  const { getLabel } = useLabelResolver(toRef(props, 'variableLabels'), ref('lucide'))

  // 桁数に応じて数値サイズを下げ、円からはみ出さないようにする
  const valueSizeClass = (v: number) => {
    const len = formatCounterValue(v).length
    if (len <= 3) return 'text-2xl'
    if (len <= 5) return 'text-xl'
    return 'text-base'
  }

  // 増加したカウンターだけバウンス(初回表示・減少では動かさない)
  const bounceTicks = reactive<Record<string, number>>({})
  watch(
    () => props.counters,
    (now, old) => {
      for (const key of props.keys) {
        const n = now[key] ?? 0
        const o = old?.[key] ?? 0
        if (n > o) bounceTicks[key] = (bounceTicks[key] ?? 0) + 1
      }
    },
    { deep: true }
  )
</script>

<style scoped>
  /* Google Fonts: Zen Maru Gothic(丸ゴ・日本語対応) */
  @import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@900&display=swap');

  .puni-badge {
    animation: puniDrop 0.4s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .puni-body {
    border: 3px solid currentColor;
  }

  .puni-value {
    font-family: 'Zen Maru Gothic', sans-serif;
  }

  /* 上半分に白いハイライト */
  .puni-gloss {
    position: absolute;
    top: 6%;
    left: 18%;
    width: 64%;
    height: 34%;
    border-radius: 9999px;
    background: linear-gradient(to bottom, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0));
    pointer-events: none;
  }

  .puni-bounce {
    animation: puniBounce 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }

  @keyframes puniDrop {
    from {
      opacity: 0;
      transform: translateY(-10px) scale(0.8);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }

  /* ぽよん: 縦につぶれて横に伸び、ゆれて戻る */
  @keyframes puniBounce {
    0% {
      transform: scale(1, 1);
    }
    25% {
      transform: scale(1.25, 0.8);
    }
    50% {
      transform: scale(0.88, 1.15);
    }
    75% {
      transform: scale(1.06, 0.96);
    }
    100% {
      transform: scale(1, 1);
    }
  }
</style>
