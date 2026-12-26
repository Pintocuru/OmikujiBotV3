<!-- src/editor/parts/MotionPicker.vue -->
<!-- モーションの選択(種類が多いため、ボタン→ポップアップの格子選択にする)。
     選択肢は motionPickerOptions.ts の enterMotionCategories / loopMotionCategories で作る -->
<template>
  <button type="button" class="btn w-full max-w-xs justify-between" @click="open = true">
    <span class="flex items-center gap-2">
      <component :is="currentItem?.icon ?? Equal" class="h-5 w-5" />
      {{ currentItem?.label ?? emptyLabel ?? '' }}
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

      <div v-for="category in categories" :key="category.label">
        <p class="mb-2 text-sm font-medium opacity-70">{{ category.label }}</p>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          <button
            v-for="item in category.items"
            :key="item.value"
            type="button"
            class="flex items-center gap-2 rounded-md border p-3 text-left transition"
            :class="
              modelValue === item.value
                ? 'border-primary bg-primary text-primary-content'
                : 'border-base-300 hover:border-primary'
            "
            @click="select(item.value)"
          >
            <component :is="item.icon" class="h-5 w-5 shrink-0" />
            <span class="text-sm font-medium">{{ item.label }}</span>
          </button>
        </div>
      </div>
    </div>
  </BaseDialog>
</template>

<script setup lang="ts">
  import { computed, ref } from 'vue'
  import { ChevronDown, Equal } from '@lucide/vue'
  import BaseDialog from '@/editor/parts/BaseDialog.vue'
  import type { MotionPickerCategory } from './motionPickerOptions'

  const props = defineProps<{
    /** 選択中のモーション。空文字は「登場と同じ」「既定値」などの空値 */
    modelValue: string
    /** ダイアログのタイトル(登場モーション / 退場モーション / アニメーション) */
    title: string
    /** カテゴリ別の選択肢(motionPickerOptions.ts で作る) */
    categories: MotionPickerCategory[]
    /** 空値の選択肢の文言。渡したときだけ空値の選択肢を出す */
    emptyLabel?: string
  }>()

  const emit = defineEmits<{ 'update:modelValue': [value: string] }>()

  const open = ref(false)
  const currentItem = computed(() =>
    props.categories.flatMap((category) => category.items).find((item) => item.value === props.modelValue)
  )

  const select = (value: string) => {
    emit('update:modelValue', value)
    open.value = false
  }
</script>
