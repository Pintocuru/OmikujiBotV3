<!-- src/editor/parts/IconOptionButton.vue -->
<template>
  <div class="tooltip min-w-20 flex-1 basis-20" :data-tip="description">
    <button
      type="button"
      :role="role"
      :aria-checked="selected"
      :aria-label="label"
      class="flex w-full cursor-pointer flex-col items-center gap-1 rounded-lg p-1 py-2 transition"
      :class="selected ? 'bg-primary text-primary-content' : 'border-2 border-base-300 hover:border-primary'"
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
  import { resolveLucideIcon, type LucideIconName } from '@/common/LucideIcon/useLucideIcon'

  withDefaults(
    defineProps<{
      icon?: LucideIconName
      label: string
      description?: string
      selected: boolean
      role: 'checkbox' | 'radio'
      compact?: boolean
    }>(),
    { compact: false }
  )

  defineEmits<{ click: [] }>()
</script>
