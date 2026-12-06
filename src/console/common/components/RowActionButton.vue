<!-- src/console/common/components/RowActionButton.vue -->
<!-- リストの行に置く、アイコンだけの操作ボタン (ツールチップ付き)。行の選択は起こさない。アイコンは default スロットに入れる -->
<template>
  <div class="tooltip tooltip-top" :data-tip="label">
    <button
      type="button"
      class="btn btn-ghost btn-xs btn-square"
      :class="{ 'text-error': danger }"
      :aria-label="label"
      @click.stop="emit('click')"
      @keydown.stop
    >
      <slot />
    </button>
  </div>
</template>

<script setup lang="ts">
  defineProps<{
    label: string
    danger?: boolean
  }>()

  const emit = defineEmits<{ click: [] }>()
</script>
