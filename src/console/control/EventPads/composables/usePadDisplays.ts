// src/console/control/EventPads/composables/usePadDisplays.ts
import { onBeforeUnmount, onMounted, shallowRef } from 'vue'
import { generatorApi } from '@/manager/services/generatorApi'
import { isDev } from '@/common/AppEnv'
import { normalizeData } from '@/common/migrations'
import { describePads, type PadDisplay } from '@/common/pads/padDisplay'
import type { PadIdType } from '@/types/OmikujiData'

/**
 * ボタンの表示内容を読み込む。Generator と同じく、保存済みの Generator 設定を優先し、
 * なければ omikujiData.js を使う (開発版は omikujiData.js のみ)。
 * 読めないときは null のまま (番号と既定色だけを表示し、空きボタン扱いもしない)。
 * 画面に戻ったときに読み直す。
 */
export function usePadDisplays() {
  const displays = shallowRef<Record<PadIdType, PadDisplay> | null>(null)
  let request = 0

  const load = async () => {
    const current = ++request
    try {
      const saved = isDev ? null : await generatorApi.loadGeneratorConfig(undefined, { rethrowConnectionError: true })
      if (current !== request) return
      displays.value = describePads(normalizeData(saved ?? window.omikujiData).data)
    } catch (error) {
      if (current !== request) return
      console.warn('[EventPads] ボタン設定を読み込めませんでした:', error)
      // 読み込み済みの表示は残す。初回だけ omikujiData.js で代用する
      if (displays.value || !window.omikujiData) return
      try {
        displays.value = describePads(normalizeData(window.omikujiData).data)
      } catch (fallbackError) {
        console.warn('[EventPads] omikujiData.js を読み込めませんでした:', fallbackError)
      }
    }
  }

  const reload = () => {
    if (document.visibilityState === 'visible') void load()
  }

  onMounted(() => {
    void load()
    window.addEventListener('focus', reload)
    document.addEventListener('visibilitychange', reload)
  })

  onBeforeUnmount(() => {
    request++
    window.removeEventListener('focus', reload)
    document.removeEventListener('visibilitychange', reload)
  })

  return { displays }
}
