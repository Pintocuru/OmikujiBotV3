<!-- src/editor/sidebar/records/RecordItem.vue -->
<template>
  <div
    class="group flex items-center gap-1 pl-4 pr-1 rounded hover:bg-neutral-content hover:text-neutral cursor-pointer"
    :class="[isSelected ? `bg-neutral text-neutral-content` : '', isDimmed ? 'opacity-40' : '']"
    @click="emit('select')"
  >
    <GripVertical v-if="draggable" class="drag-handle w-3 h-3 shrink-0 opacity-0 group-hover:opacity-30 cursor-grab" />
    <EyeOff v-if="isEnabled === false" class="w-3 h-3 shrink-0 opacity-40" />
    <span
      class="text-sm py-1 truncate flex-1 min-w-0 select-none"
      :class="[!isSelected ? 'opacity-70' : '', isEnabled === false ? 'line-through' : '']"
    >
      {{ label }}
    </span>
    <slot name="menu" />
  </div>
</template>

<script setup lang="ts">
  import { GripVertical, EyeOff } from '@lucide/vue'

  // Boolean の props は未指定だと false になるため、isEnabled を渡さない一覧で
  // 「無効」表示(取り消し線・目のアイコン)になってしまう。未指定は undefined のままにする
  withDefaults(
    defineProps<{
      label: string
      isEnabled?: boolean
      draggable?: boolean
      isSelected: boolean
      /** タグ絞り込みで該当しない項目(薄表示・操作は通常どおり) */
      isDimmed?: boolean
    }>(),
    { isEnabled: undefined }
  )

  const emit = defineEmits<{
    select: []
  }>()
</script>
