<!-- src/editor/helpers/IconKeyChanger/InvalidIconKeyAlert.vue -->
<template>
  <div class="alert alert-error">
    <TriangleAlert class="w-4 h-4" />
    <div class="flex-1">
      <span class="font-semibold">{{ t('iconKeyChanger.invalidAlert.title') }}</span>
      <p class="text-sm mt-1">{{ t('iconKeyChanger.invalidAlert.description') }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { TriangleAlert } from '@lucide/vue'

  const { t } = useI18n()
</script>
