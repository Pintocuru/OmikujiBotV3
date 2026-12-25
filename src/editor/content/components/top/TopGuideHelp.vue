<!-- src/editor/content/components/top/TopGuideHelp.vue -->
<!-- TOPページ: はてなボタンで開く詳しい説明(全体の流れ / 各カテゴリ)。events は判定の順番も表示する -->
<template>
  <HelpButton :title="title">
    <p class="whitespace-pre-line">{{ t(`topPage.help.${topic}`, placeholderExamples) }}</p>
    <template v-if="isEvent">
      <h3 class="font-bold">{{ t('topPage.orderHelp.title') }}</h3>
      <p>{{ t('topPage.orderHelp.summary') }}</p>
      <p v-if="topic === 'comments'">{{ t('topPage.orderHelp.comments') }}</p>
    </template>
  </HelpButton>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { eventCategory, type CategoryType } from '@/types/OmikujiData'
  import HelpButton from '@/editor/parts/HelpButton.vue'

  export type TopGuideTopic = CategoryType | 'overview'

  const props = defineProps<{
    topic: TopGuideTopic
  }>()

  const { t } = useI18n()

  // 記法の例は、翻訳文の中で解釈されないように引数で渡す
  const placeholderExamples = { ph: '<<item>>', user: '<<user>>' }

  const isEvent = computed(() => (eventCategory as readonly string[]).includes(props.topic))
  const title = computed(() =>
    props.topic === 'overview' ? t('topPage.intro.title') : t(`categories.${props.topic}.label`)
  )
</script>
