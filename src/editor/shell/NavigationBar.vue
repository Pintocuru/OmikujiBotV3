<!-- src/editor/shell/NavigationBar.vue -->
<template>
  <nav class="sticky top-4 z-30 mb-4 flex items-center gap-2 rounded-box border border-base-300 bg-base-100/90 p-1 shadow-sm backdrop-blur" :aria-label="t('shell.navigation.label')">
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
    <div class="flex min-w-0 items-center gap-2">
      <component :is="IconComponent" v-if="IconComponent" class="h-5 w-5 shrink-0" />
      <span class="truncate text-lg font-bold">{{ label }}</span>
    </div>
    <div v-if="description" class="ml-auto hidden min-w-0 truncate text-sm opacity-70 md:block" :title="description">
      {{ description }}
    </div>
    <div class="ml-auto flex shrink-0 items-center gap-1 md:ml-0">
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
  import { computed } from 'vue'
  import { storeToRefs } from 'pinia'
  import { useI18n } from 'vue-i18n'
  import { ArrowLeft, ArrowRight, Home } from '@lucide/vue'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import { resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'

  const { t } = useI18n()
  const navigationStore = useNavigationStore()
  const { canGoBack, canGoForward, isTopPage, selectedCategory } = storeToRefs(navigationStore)

  const label = computed(() => (isTopPage.value ? t('topPage.label') : t(`categories.${selectedCategory.value}.label`)))
  const description = computed(() =>
    isTopPage.value ? '' : t(`categories.${selectedCategory.value}.description`)
  )
  const IconComponent = computed(() =>
    resolveLucideIcon(isTopPage.value ? 'Home' : categoryContentMap[selectedCategory.value].icon)
  )
</script>
