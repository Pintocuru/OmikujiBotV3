<!-- src/editor/assets/characters/components/image/ImageSettingsInfo.vue -->
<!-- 画像設定のヘルプの中身 (HelpButton のスロットに入れて使う) -->
<template>
  <i18n-t keypath="characterImage.help.place" tag="p">
    <template #code>
      <code class="label bg-accent text-accent-content">images/[character ID]</code>
    </template>
  </i18n-t>
  <p>{{ t('characterImage.help.detect', { button: t('characterImage.layer.detect') }) }}</p>
  <p>{{ t('characterImage.help.status') }}</p>
  <p>
    <strong>{{ t('characterImage.help.layerFeature') }}</strong> {{ t('characterImage.help.layerDesc') }}
  </p>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'

  const { t } = useI18n()
</script>
