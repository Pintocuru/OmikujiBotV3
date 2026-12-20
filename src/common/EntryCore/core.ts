// src/common/EntryCore/core.ts
import { createApp, type Component } from 'vue'
import { createPinia } from 'pinia'
import { MotionPlugin } from '@vueuse/motion'
import { isDev } from '@/common/AppEnv'

type RootProps = Record<string, unknown>

export function createBaseApp(AppComponent: Component, props?: RootProps) {
  const pinia = createPinia()
  const app = createApp(AppComponent, props)

  app.config.errorHandler = (err, instance) => {
    console.error('エラー:', err)
    // props/data/el の丸ごと出力は視聴者情報等が混ざるため開発時のみ
    if (isDev && instance) {
      console.log('props:', instance.$props)
      console.log('data:', instance.$data)
      console.log('el:', instance.$el)
    }
  }

  app.use(pinia)
  app.use(MotionPlugin)

  return app
}

/** OneSDK を使えなかったときの表示 (ErrorInfo。15 秒後に自動で再読み込みする) */
async function mountLoadError(error: unknown) {
  console.error('OneSDK の読み込み・接続に失敗しました:', error)
  // 通常は使わないので、静的 import にしない
  const ErrorInfo = (await import('../ErrorInfo/ErrorInfo.vue')).default
  createBaseApp(ErrorInfo, { errorDetail: error instanceof Error ? error.message : String(error) }).mount('#App')
}

// MainGenerator用：OneSDKを動的importで読む（静的importを排除）
// 読み込み・接続に失敗したときは、画面を空にせず ErrorInfo を表示する
export async function createAppOneSDK(AppComponent: Component, props?: RootProps) {
  try {
    const OneSDK = (await import('@onecomme.com/onesdk')).default
    if (!OneSDK) throw new Error('OneSDK が読み込まれていません')
    await OneSDK.ready()
  } catch (error) {
    await mountLoadError(error)
    return
  }

  createBaseApp(AppComponent, props).mount('#App')
}
