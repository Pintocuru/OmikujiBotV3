<!-- src/console/common/components/RecordMenuList.vue -->
<!-- 左側の選択リスト (その日の配信一覧・記録一覧)。行の中身は item スロット、行の操作ボタンは actions スロットに入れる -->
<template>
  <ul class="menu w-full gap-1 rounded-box bg-base-200">
    <li class="menu-title">{{ title }}</li>
    <li v-if="items.length === 0" class="px-4 py-2 text-sm opacity-60">{{ emptyText }}</li>
    <li v-for="item in items" :key="itemKey(item)">
      <div
        role="button"
        tabindex="0"
        class="flex items-center justify-between gap-2"
        :class="{ 'menu-active': isActive(item) }"
        :aria-pressed="isActive(item)"
        @click="emit('select', item)"
        @keydown.enter.self.prevent="emit('select', item)"
        @keydown.space.self.prevent="emit('select', item)"
      >
        <span class="flex min-w-0 flex-col items-start">
          <slot name="item" :item="item" />
        </span>
        <div class="flex shrink-0 gap-1">
          <slot name="actions" :item="item" />
        </div>
      </div>
    </li>
  </ul>
</template>

<script setup lang="ts" generic="T">
  defineProps<{
    title: string
    emptyText: string
    items: readonly T[]
    itemKey: (item: T) => string | number
    isActive: (item: T) => boolean
  }>()

  const emit = defineEmits<{
    select: [item: T]
  }>()
</script>
