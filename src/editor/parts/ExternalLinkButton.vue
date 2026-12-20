<!-- src/editor/parts/ExternalLinkButton.vue -->
<template>
  <div v-if="isValid" class="tooltip tooltip-top" :data-tip="title ?? t('editorUi.externalLink.open')">
    <button
      type="button"
      class="btn btn-sm btn-ghost btn-square"
      :aria-label="title ?? t('editorUi.externalLink.open')"
      @click="openUrl"
    >
      <ExternalLink class="w-4 h-4" />
    </button>
  </div>
</template>

<script setup lang="ts">
  import { computed } from 'vue'
  import { useI18n } from 'vue-i18n'
  import { ExternalLink } from '@lucide/vue'

  const { t } = useI18n()

  const props = defineProps<{
    url: string
    title?: string
  }>()

  // http / https だけ開く(javascript: や file: は開かない)
  const isValid = computed(() => {
    if (!props.url) return false
    try {
      const { protocol } = new URL(props.url)
      return protocol === 'https:' || protocol === 'http:'
    } catch {
      return false
    }
  })

  const openUrl = () => {
    if (isValid.value) window.open(props.url, '_blank', 'noopener,noreferrer')
  }
</script>
