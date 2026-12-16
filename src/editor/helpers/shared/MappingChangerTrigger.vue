<!-- src/editor/helpers/shared/MappingChangerTrigger.vue -->
<!-- キャラクター変更・iconKey 変更で共用するトリガーボタン。問題がなければアイコン+件数だけ(compact)、問題があれば点滅してラベルも出る -->
<template>
  <div class="tooltip" :data-tip="tooltip">
    <button
      type="button"
      :class="[
        'btn',
        'btn-sm',
        showLabel ? 'gap-2' : 'gap-1',
        status === 'ok' ? 'btn-ghost' : 'btn-warning',
        status === 'invalid' && 'animate-pulse',
      ]"
      @click="emit('click')"
    >
      <component :is="icon" class="w-4 h-4" />
      <span v-if="showLabel">{{ label }}</span>
      <slot />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed, type Component } from 'vue'

  const props = defineProps<{
    icon: Component
    label: string
    tooltip: string
    // invalid=存在しないキー(点滅) / unset=未選択 / ok=問題なし
    status: 'invalid' | 'unset' | 'ok'
    compact?: boolean
  }>()

  const emit = defineEmits<{ click: [] }>()

  const showLabel = computed(() => !props.compact || props.status !== 'ok')
</script>

<style scoped src="@/editor/helpers/shared/softPulse.css"></style>
