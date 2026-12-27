// src/console/composables/useConsoleNavigation.ts
import { ref, watchEffect } from 'vue'
import { useI18n } from 'vue-i18n'
import { notify } from '@/common/Notice/notify'
import { getConsoleViewMeta, type ConsoleViewKey } from '../maps/ConsoleViewMap'
import { getConsoleViewKeys } from '../consoleRegistry'
import { isConsoleWindow, openConsoleWindow } from './consoleWindow'

/** LiveConsole の画面選択と、別ウィンドウ起動を管理する */
export const useConsoleNavigation = () => {
  const { t } = useI18n()
  const keys = getConsoleViewKeys()
  const embeddedKeys = keys.filter((key) => getConsoleViewMeta(key).launch !== 'window')

  const hashKey = keys.find((key) => key === location.hash.slice(1))
  // 別ウィンドウ専用の画面と、埋め込み画面を別ウィンドウで開いた場合は、ヘッダーを出さない
  const windowKey =
    hashKey && (getConsoleViewMeta(hashKey).launch === 'window' || isConsoleWindow(hashKey)) ? hashKey : undefined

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
    if (!openConsoleWindow(key))
      notify.warning(t('shell.windowOpenFailed.title'), { text: t('shell.windowOpenFailed.body') })
  }

  const select = (key: ConsoleViewKey) => {
    if (getConsoleViewMeta(key).launch === 'window') return openInWindow(key)
    current.value = key
    history.replaceState(null, '', `#${key}`)
  }

  return { keys, windowKey, current, select }
}
