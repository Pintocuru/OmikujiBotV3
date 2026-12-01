// src/console/composables/useConsoleLocale.ts
import { ref } from 'vue'
import i18n from '@/i18n/consoleI18n'

export type ConsoleLocale = 'ja' | 'en'
const STORAGE_KEY = 'omikuji-console-locale'
const isLocale = (value: string | null): value is ConsoleLocale => value === 'ja' || value === 'en'

const readLocale = (): ConsoleLocale => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return isLocale(saved) ? saved : 'ja'
  } catch {
    return 'ja'
  }
}

const locale = ref<ConsoleLocale>(readLocale())
i18n.global.locale.value = locale.value

let listening = false

/** Console の言語設定。別ウィンドウとは localStorage の storage イベントで同期する */
export const useConsoleLocale = () => {
  const apply = (value: ConsoleLocale) => {
    locale.value = value
    i18n.global.locale.value = value
  }

  if (!listening && typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY && event.key !== null) return
      apply(isLocale(event.newValue) ? event.newValue : 'ja')
    })
    listening = true
  }

  const setLocale = (value: ConsoleLocale) => {
    if (!isLocale(value)) return
    apply(value)
    try {
      localStorage.setItem(STORAGE_KEY, value)
    } catch {
      // 保存できない環境でも、現在のウィンドウ内では切り替える。
    }
  }

  return { locale, setLocale }
}
