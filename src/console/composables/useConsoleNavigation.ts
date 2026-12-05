// src/console/composables/useConsoleNavigation.ts
import { ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { notify } from '@/common/Notice/notify'
import { getConsoleViewMeta, type ConsoleViewKey } from '../maps/ConsoleViewMap'
import { getConsoleViewKeys } from '../consoleRegistry'

/** LiveConsole の画面選択と、別ウィンドウ起動を管理する */
export const useConsoleNavigation = () => {
  const { t } = useI18n()
  const keys = getConsoleViewKeys()
  const embeddedKeys = keys.filter((key) => getConsoleViewMeta(key).launch !== 'window')

  const hashKey = keys.find((key) => key === location.hash.slice(1))
  const windowKey = hashKey && getConsoleViewMeta(hashKey).launch === 'window' ? hashKey : undefined

  watchEffect(() => {
    if (!windowKey) {
      document.title = t('shell.title')
      return
    }
    const meta = getConsoleViewMeta(windowKey)
    document.title = meta.labelKey ? t(meta.labelKey) : meta.label
  })

  const current = ref<ConsoleViewKey | undefined>(windowKey ?? hashKey ?? embeddedKeys[0])

  const openInWindow = (key: ConsoleViewKey) => {
    const url = new URL(location.href)
    url.hash = key
    const { width, height } = getConsoleViewMeta(key).windowSize ?? { width: 1280, height: 720 }
    const opened = window.open(url.href, `omikuji-console-${key}`, `popup,width=${width},height=${height}`)
    if (opened) opened.focus()
    else notify.warning(t('shell.windowOpenFailed.title'), { text: t('shell.windowOpenFailed.body') })
  }

  const select = (key: ConsoleViewKey) => {
    if (getConsoleViewMeta(key).launch === 'window') return openInWindow(key)
    current.value = key
    history.replaceState(null, '', `#${key}`)
  }

  return { keys, windowKey, current, select }
}
