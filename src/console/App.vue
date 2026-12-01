<!-- src/console/App.vue -->
<template>
  <div class="min-h-screen bg-base-100 text-base-content">
    <ConsoleHeader v-if="!windowKey" :keys="keys" :current="current" @select="select" />
    <component :is="currentComponent" v-if="currentComponent" :key="current" />
    <p v-else class="p-6 text-sm opacity-70">{{ t('console.empty') }}</p>
    <ToastHost />
    <DialogHost />
  </div>
</template>

<script setup lang="ts">
  import { computed, defineAsyncComponent, h, type Component } from 'vue'
  import ToastHost from '@/common/Notice/ToastHost.vue'
  import DialogHost from '@/common/Dialog/DialogHost.vue'
  import { configureDialogLabels } from '@/common/Dialog/dialogState'
  import ConsoleHeader from './shell/ConsoleHeader.vue'
  import { useConsoleNavigation } from './composables/useConsoleNavigation'
  import { useConsoleTheme } from './composables/useConsoleTheme'
  import { useConsoleLocale } from './composables/useConsoleLocale'
  import { useConsoleT } from './composables/useConsoleT'
  import { useServerConnection } from './composables/useServerConnection'
  import type { ConsoleViewKey } from './maps/ConsoleViewMap'
  import { getConsoleViewLoader } from './consoleRegistry'

  useConsoleTheme()
  useConsoleLocale()
  useServerConnection()

  const t = useConsoleT()
  configureDialogLabels(() => ({
    ok: t('console.dialog.ok'),
    cancel: t('console.dialog.cancel'),
    confirm: t('console.dialog.confirm'),
    delete: t('console.dialog.delete'),
    deleteTitle: t('console.dialog.deleteTitle'),
    deleteText: t('console.dialog.deleteText'),
  }))

  const { keys, windowKey, current, select } = useConsoleNavigation()
  const loadFailed: Component = {
    render: () => h('p', { class: 'p-6 text-sm text-error' }, t('console.loadFailed')),
  }
  const components = new Map<ConsoleViewKey, Component>()
  const toComponent = (key: ConsoleViewKey): Component | undefined => {
    const loader = getConsoleViewLoader(key)
    if (!loader) return undefined
    let component = components.get(key)
    if (!component) {
      component = defineAsyncComponent({ loader: () => loader().then((m) => m.default), errorComponent: loadFailed })
      components.set(key, component)
    }
    return component
  }
  const currentComponent = computed(() => (current.value ? toComponent(current.value) : undefined))
</script>
