// src/generator/stores/useAppStatus.ts
import { ref } from 'vue'
import type { AppStatus, HttpStatus, ReceiveStatus } from '@/types/core'

export const useAppStatus = () => {
  /**
   * 状態は層ごとに分ける
   * - status: 表示(データを読み込めて画面を出せるか)
   * - receiveStatus: 受信(WebSocket でコメントなどを受け取れているか)
   * - httpStatus: HTTP(投稿・枠の操作などが使えるか)
   */
  const status = ref<AppStatus>('initializing')
  const errorDetail = ref<string | null>(null)
  const receiveStatus = ref<ReceiveStatus>('connecting')
  const httpStatus = ref<HttpStatus>('unknown')

  // status変更
  const setStatus = (value: AppStatus) => {
    status.value = value
    // error以外になったらリセット
    if (value !== 'error') errorDetail.value = null
  }

  // エラー時(画面を出せない致命的な失敗のときだけ使う)
  const setError = (detail: string) => {
    errorDetail.value = detail
    status.value = 'error'
  }

  const setReceiveStatus = (value: ReceiveStatus) => {
    receiveStatus.value = value
  }

  const setHttpStatus = (value: HttpStatus) => {
    httpStatus.value = value
  }

  return {
    // 状態
    status,
    errorDetail,
    receiveStatus,
    httpStatus,

    // アクション
    setStatus,
    setError,
    setReceiveStatus,
    setHttpStatus,
  }
}
