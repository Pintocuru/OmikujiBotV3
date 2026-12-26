<!-- src/editor/parts/IconOptionButton.vue -->
<template>
  <div class="tooltip min-w-20 flex-1 basis-20" :data-tip="description">
    <button
      type="button"
      :role="role"
      :aria-checked="selected"
      :aria-label="label"
      class="flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg p-1 py-2 transition"
      :class="selectedClass"
      @click="$emit('click')"
    >
      <span class="flex h-6 w-6 items-center justify-center">
        <component :is="resolveLucideIcon(icon)" class="h-6 w-6" />
      </span>
      <span v-if="!compact" class="text-xs wrap-break-word">{{ label }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { resolveLucideIcon, type LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  const props = withDefaults(
    defineProps<{
      icon?: LucideIconName
      label: string
      description?: string
      selected: boolean
      role: 'checkbox' | 'radio'
      compact?: boolean
      /** 選択時の色。詳細設定など一段下の選択では secondary を使う */
      color?: 'primary' | 'secondary'
    }>(),
    { compact: false, color: 'primary' }
  )

  const selectedClass = computed(() => {
    if (props.color === 'secondary') {
      return props.selected ? 'bg-secondary text-secondary-content' : 'border-2 border-base-300 hover:border-secondary'
    }
    return props.selected ? 'bg-primary text-primary-content' : 'border-2 border-base-300 hover:border-primary'
  })

  defineEmits<{ click: [] }>()
</script>
