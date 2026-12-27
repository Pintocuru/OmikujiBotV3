// src/console/composables/consoleWindow.ts
import { getConsoleViewMeta, type ConsoleViewKey } from '../maps/ConsoleViewMap'

const windowName = (key: ConsoleViewKey) => `omikuji-console-${key}`

/** この画面が、指定した画面用の別ウィンドウかどうか (window.name は再読み込みしても残る) */
export const isConsoleWindow = (key: ConsoleViewKey) => window.name === windowName(key)

/** 画面を別ウィンドウで開く。ブロックされたら false */
export const openConsoleWindow = (key: ConsoleViewKey): boolean => {
  const url = new URL(location.href)
  url.hash = key
  const { width, height } = getConsoleViewMeta(key).windowSize ?? { width: 1280, height: 720 }
  const opened = window.open(url.href, windowName(key), `popup,width=${width},height=${height}`)
  opened?.focus()
  return !!opened
}
