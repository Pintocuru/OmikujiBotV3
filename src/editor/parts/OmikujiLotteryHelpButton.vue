<!-- src/editor/parts/OmikujiLotteryHelpButton.vue -->
<!-- おみくじの候補絞り込みと抽選順の説明 -->
<template>
  <HelpButton :title="t('omikujiItem.lotteryHelp.title')">
    <p>{{ t('omikujiItem.lotteryHelp.summary') }}</p>
    <ul class="list-disc pl-5 space-y-2">
      <li>{{ t('omikujiItem.lotteryHelp.candidates') }}</li>
      <li>{{ t('omikujiItem.lotteryHelp.priority') }}</li>
      <li>{{ t('omikujiItem.lotteryHelp.weight') }}</li>
      <li>{{ t('omikujiItem.lotteryHelp.cooldown') }}</li>
      <li>{{ t('omikujiItem.lotteryHelp.order') }}</li>
    </ul>
  </HelpButton>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import HelpButton from '@/editor/parts/HelpButton.vue'

  const { t } = useI18n()
</script>
