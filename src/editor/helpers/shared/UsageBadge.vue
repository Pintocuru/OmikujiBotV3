<!-- src/editor/helpers/shared/UsageBadge.vue -->
<!-- 使用箇所数を「×3」で表示する(言語に依存しない。title だけ翻訳) -->
<template>
  <span class="text-xs opacity-70" :title="t('mapping.usageCount', { count })">×{{ count }}</span>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'

  const { t } = useI18n()

  defineProps<{
    count: number
  }>()
</script>
