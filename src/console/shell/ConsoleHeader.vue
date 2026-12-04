<!-- src/console/shell/ConsoleHeader.vue -->
<template>
  <header class="flex items-center justify-between p-2 bg-primary text-primary-content shadow-md z-40">
    <div class="flex items-center gap-4 min-w-0">
      <!-- コンソールタイトル -->
      <h1 class="font-extrabold text-lg whitespace-nowrap">{{ t('console.title') }}</h1>
      <!-- ナビゲーションメニュー -->
      <nav
        :role="isDev && showProductPresets ? undefined : 'tablist'"
        :aria-label="t('console.header.navLabel')"
        class="flex items-center gap-1 min-w-0"
      >
        <template v-for="group in groups" :key="group.category ?? 'all'">
          <div v-if="group.category" class="dropdown">
            <div
              tabindex="0"
              role="button"
              class="flex items-center gap-1 px-2 py-1 text-sm border-b-2 transition-colors whitespace-nowrap cursor-pointer"
              :class="
                isActive(group)
                  ? 'border-primary-content font-semibold'
                  : 'border-transparent opacity-80 hover:opacity-100'
              "
            >
              {{ t(group.label) }}
              <template v-if="isActive(group) && current">
                <span class="opacity-60" aria-hidden="true">›</span>
                <component
                  :is="resolveLucideIcon(getConsoleViewMeta(current).icon)"
                  class="w-4 h-4"
                  aria-hidden="true"
                />
                {{ viewLabel(current) }}
              </template>
              <ChevronDown class="w-3 h-3" aria-hidden="true" />
            </div>
            <ul
              tabindex="0"
              class="dropdown-content menu bg-base-100 text-base-content rounded-box z-50 mt-1 w-56 p-1 shadow-lg"
            >
              <li v-for="key in group.keys" :key="key">
                <button type="button" :class="{ 'menu-active': key === current }" @click="selectAndClose(key)">
                  <component :is="resolveLucideIcon(getConsoleViewMeta(key).icon)" class="w-4 h-4" aria-hidden="true" />
                  {{ viewLabel(key) }}
                  <span v-if="getConsoleViewMeta(key).launch === 'window'" aria-hidden="true">↗</span>
                </button>
              </li>
            </ul>
          </div>
          <template v-else>
            <button
              v-for="key in group.keys"
              :key="key"
              type="button"
              role="tab"
              :aria-selected="key === current"
              class="flex items-center gap-1 px-2 py-1 text-sm border-b-2 transition-colors whitespace-nowrap"
              :class="
                key === current
                  ? 'border-primary-content font-semibold'
                  : 'border-transparent opacity-80 hover:opacity-100'
              "
              @click="emit('select', key)"
            >
              <component :is="resolveLucideIcon(getConsoleViewMeta(key).icon)" class="w-4 h-4" aria-hidden="true" />
              {{ viewLabel(key) }}
              <span v-if="getConsoleViewMeta(key).launch === 'window'" aria-hidden="true">↗</span>
            </button>
          </template>
        </template>
      </nav>
    </div>
    <div class="flex items-center gap-2 shrink-0">
      <!-- サーバー状態 -->
      <ServerStatus v-if="isDev" />

      <!-- Language -->
      <label class="tooltip tooltip-left" :data-tip="t('console.header.language')">
        <span class="sr-only">{{ t('console.header.language') }}</span>
        <button
          type="button"
          class="btn btn-xs bg-primary text-primary-content border-primary-content/60 gap-1"
          :aria-label="t('console.header.language')"
          @click="onLocaleChange(locale === 'ja' ? 'en' : 'ja')"
        >
          <Languages class="size-3.5" />
          {{ locale === 'ja' ? '日本語' : 'English' }}
        </button>
      </label>
      <div class="tooltip tooltip-left" :data-tip="themeTitle">
        <button type="button" class="btn btn-sm btn-square" :aria-label="themeTitle" @click="toggleTheme">
          <component :is="isDark ? Sun : Moon" class="w-4 h-4" />
        </button>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
  import { useI18n } from 'vue-i18n'
  import { computed } from 'vue'
  import { ChevronDown, Moon, Sun } from '@lucide/vue'
  import { isDev, showProductPresets } from '@/common/AppEnv'
  import { resolveLucideIcon } from '@/common/LucideIcon/useLucideIcon'
  import { useConsoleTheme } from '../composables/useConsoleTheme'
  import { useConsoleLocale, type ConsoleLocale } from '../composables/useConsoleLocale'
  import { useServerConnection } from '../composables/useServerConnection'
  import { consoleCategoryMap, getConsoleViewMeta, type ConsoleViewKey } from '../maps/ConsoleViewMap'
  import type { ConsoleViewCategory } from '../types'
  import ServerStatus from './ServerStatus.vue'
  import { Languages } from '@lucide/vue'

  const props = defineProps<{ keys: ConsoleViewKey[]; current: ConsoleViewKey | undefined }>()
  const emit = defineEmits<{ select: [key: ConsoleViewKey] }>()
  const { t } = useI18n()
  const { locale, setLocale } = useConsoleLocale()
  const { isDark, toggleTheme } = useConsoleTheme()
  const themeTitle = computed(() => t(isDark.value ? 'console.header.themeToLight' : 'console.header.themeToDark'))
  const { connected } = useServerConnection()
  const visibleKeys = computed(() =>
    props.keys.filter((key) => getConsoleViewMeta(key).launch !== 'window' || connected.value)
  )
  type TabGroup = { category?: ConsoleViewCategory; label: string; keys: ConsoleViewKey[] }
  const groups = computed<TabGroup[]>(() => {
    if (!(isDev && showProductPresets)) return [{ label: '', keys: visibleKeys.value }]
    return (Object.keys(consoleCategoryMap) as ConsoleViewCategory[])
      .map((category) => ({
        category,
        label: consoleCategoryMap[category],
        keys: visibleKeys.value.filter((key) => getConsoleViewMeta(key).category === category),
      }))
      .filter((group) => group.keys.length > 0)
  })
  const isActive = (group: TabGroup) => !!props.current && group.keys.includes(props.current)
  const viewLabel = (key: ConsoleViewKey) => {
    const meta = getConsoleViewMeta(key)
    return meta.labelKey ? t(meta.labelKey) : meta.label
  }
  const onLocaleChange = (value: string) => setLocale(value as ConsoleLocale)
  const selectAndClose = (key: ConsoleViewKey) => {
    emit('select', key)
    if (document.activeElement instanceof HTMLElement) document.activeElement.blur()
  }
</script>
