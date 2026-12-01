// src/console/composables/useConsoleT.ts
import i18n from '@/i18n/consoleI18n'

/** Console の翻訳関数。テンプレートの描画時に呼ぶことで locale の変更に追従する */
export const useConsoleT = () =>
  (key: string, values?: Record<string, string | number>) => i18n.global.t(key, values ?? {})
