<!-- src/console/common/components/UserCell.vue -->
<!-- 表のセルに出す、ユーザーのアイコンと名前 -->
<template>
  <div class="flex items-center gap-2">
    <UserIcon :src="src" :userName="name" />
    <span class="min-w-0 truncate">{{ name }}</span>
  </div>
</template>

<script setup lang="ts">
  import UserIcon from './UserIcon.vue'

  defineProps<{
    name: string
    src?: string
  }>()
</script>
