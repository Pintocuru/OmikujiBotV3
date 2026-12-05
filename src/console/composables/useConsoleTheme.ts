// src/console/composables/useConsoleTheme.ts
import { computed, ref } from 'vue'

const THEME_STORAGE_KEY = 'omikuji-console-theme'

const getInitialTheme = (): 'dark' | 'light' => {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark'
  } catch {
    return 'dark'
  }
}

const theme = ref<'dark' | 'light'>(getInitialTheme())

/** Console のテーマ状態・適用・永続化を管理する */
export const useConsoleTheme = () => {
  document.documentElement.dataset.theme = theme.value

  const isDark = computed(() => theme.value === 'dark')

  const toggleTheme = () => {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
    document.documentElement.dataset.theme = theme.value
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme.value)
    } catch {
      // localStorageが利用できない環境では、現在の画面内でのみ切り替える。
    }
  }

  return { isDark, toggleTheme }
}
