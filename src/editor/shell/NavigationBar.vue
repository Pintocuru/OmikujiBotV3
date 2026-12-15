<!-- src/editor/shell/NavigationBar.vue -->
<template>
  <nav class="sticky top-4 z-30 mb-4 flex items-center justify-between gap-1 rounded-box border border-base-300 bg-base-100/90 p-1 shadow-sm backdrop-blur" :aria-label="t('shell.navigation.label')">
    <button
      type="button"
      class="btn btn-sm btn-square btn-ghost"
      :disabled="isTopPage"
      :title="t('shell.navigation.top')"
      :aria-label="t('shell.navigation.top')"
      @click="navigationStore.showTopPage()"
    >
      <Home class="h-4 w-4" />
    </button>
    <div class="flex items-center gap-1">
      <button
        type="button"
        class="btn btn-sm btn-square btn-ghost"
        :disabled="!canGoBack"
        :title="t('shell.navigation.back')"
        :aria-label="t('shell.navigation.back')"
        @click="navigationStore.goBack()"
      >
        <ArrowLeft class="h-4 w-4" />
      </button>
      <button
        type="button"
        class="btn btn-sm btn-square btn-ghost"
        :disabled="!canGoForward"
        :title="t('shell.navigation.forward')"
        :aria-label="t('shell.navigation.forward')"
        @click="navigationStore.goForward()"
      >
        <ArrowRight class="h-4 w-4" />
      </button>
    </div>
  </nav>
</template>

<script setup lang="ts">
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { ArrowLeft, ArrowRight, Home } from '@lucide/vue'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'

  const { t } = useI18n()
  const navigationStore = useNavigationStore()
  const { canGoBack, canGoForward, isTopPage } = storeToRefs(navigationStore)
</script>
