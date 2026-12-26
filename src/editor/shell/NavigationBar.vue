<!-- src/editor/shell/NavigationBar.vue -->
<template>
  <nav
    class="sticky top-0 z-10 mb-4 flex items-center gap-2 rounded-box border border-base-300 bg-base-100/90 px-2 py-1.5 shadow-sm backdrop-blur"
    :aria-label="t('shell.navigation.label')"
  >
    <template v-if="!isTopPage">
      <button
        type="button"
        class="btn btn-sm btn-square btn-ghost"
        :title="t('shell.navigation.top')"
        :aria-label="t('shell.navigation.top')"
        @click="navigationStore.showTopPage()"
      >
        <Home class="h-4 w-4" />
      </button>
      <ChevronRight class="h-4 w-4 shrink-0 opacity-40" aria-hidden="true" />
    </template>

    <div class="flex min-w-0 flex-1 items-baseline gap-3">
      <div class="flex shrink-0 items-center gap-2 self-center">
        <component :is="IconComponent" v-if="IconComponent" class="h-5 w-5 shrink-0" />
        <span class="whitespace-nowrap text-lg font-bold">{{ label }}</span>
        <span v-if="isTopPage"> <TopGuideHelp topic="overview" /></span>
      </div>
      <span
        v-if="description"
        class="hidden min-w-0 truncate text-xs opacity-60 self-center md:block"
        :title="description"
      >
        {{ description }}
      </span>
    </div>

    <div class="ml-auto flex shrink-0 items-center gap-1">
      <button
        type="button"
        class="btn btn-sm btn-square btn-ghost"
        :disabled="!canUndo"
        :title="t('shell.navigation.undo')"
        :aria-label="t('shell.navigation.undo')"
        @click="omikujiStore.undo()"
      >
        <Undo2 class="h-4 w-4" />
      </button>
      <button
        type="button"
        class="btn btn-sm btn-square btn-ghost"
        :disabled="!canRedo"
        :title="t('shell.navigation.redo')"
        :aria-label="t('shell.navigation.redo')"
        @click="omikujiStore.redo()"
      >
        <Redo2 class="h-4 w-4" />
      </button>
      <div class="mx-1 h-5 w-px bg-base-300" aria-hidden="true"></div>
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
  import { ArrowLeft, ArrowRight, ChevronRight, Home, Redo2, Undo2 } from '@lucide/vue'
  import { useNavigationStore } from '@/editor/stores/useNavigationStore'
  import { categoryContentMap } from '@/editor/maps/category/CategoryContentMap'
  import { resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'
  import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
  import { useUndoShortcuts } from './useUndoShortcuts'
  import TopGuideHelp from '@/editor/content/components/top/TopGuideHelp.vue'

  const { t } = useI18n()
  const navigationStore = useNavigationStore()
  const { canGoBack, canGoForward, isTopPage, selectedCategory } = storeToRefs(navigationStore)

  const omikujiStore = useOmikujiStore()
  const { canUndo, canRedo } = storeToRefs(omikujiStore)
  useUndoShortcuts(omikujiStore.undo, omikujiStore.redo)

  const label = computed(() => (isTopPage.value ? t('topPage.label') : t(`categories.${selectedCategory.value}.label`)))
  const description = computed(() => (isTopPage.value ? '' : t(`categories.${selectedCategory.value}.description`)))
  const IconComponent = computed(() =>
    resolveLucideIcon(isTopPage.value ? 'Home' : categoryContentMap[selectedCategory.value].icon)
  )
</script>
