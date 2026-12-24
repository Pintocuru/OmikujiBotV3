// src/sdk/subscribe/GetSurveys.ts
import { addSurveyListener, startOneSDK, type SurveyPayload } from '@/sdk/connection/OneSDKHub'

let removeListener: (() => void) | null = null

/** アンケートを購読する。もう一度呼ぶと、前回の購読は解除される */
export async function GetSurveys(callback: (payload: SurveyPayload) => void): Promise<boolean> {
  removeListener?.()
  const remove = addSurveyListener(callback)
  removeListener = remove

  const ok = await startOneSDK()
  if (!ok) {
    remove()
    if (removeListener === remove) removeListener = null
  }
  return ok
}

/** アンケートの購読を解除する(購読中でなければ何もしない) */
export function unsubscribeSurveys(): void {
  removeListener?.()
  removeListener = null
}

if (import.meta.hot) {
  import.meta.hot.dispose(unsubscribeSurveys)
}
