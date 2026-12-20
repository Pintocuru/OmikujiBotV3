// src/common/ErrorInfo/connectionBadge.ts
// 右上の接続バッジに何を出すかを決める(層ごとの状態 → 表示)。表示言い回しはここに集める
import type { AppStatus, HttpStatus, ReceiveStatus } from '@/types/core'

export type ConnectionBadgeKind = 'connecting' | 'connected' | 'receive-lost' | 'http-limited' | 'error' | 'data-mismatch'

export type ConnectionBadge = {
  kind: ConnectionBadgeKind
  label: string
  /** 原因と、利用者がすること(あれば) */
  detail?: string
  /** 指定があれば、この時間(ミリ秒)で自動的に消す。なければ出しっぱなし */
  autoHideMs?: number
}

const CONNECTED_HIDE_MS = 3000
const HTTP_LIMITED_HIDE_MS = 10000

export function resolveConnectionBadge(input: {
  status: AppStatus
  receive: ReceiveStatus
  http: HttpStatus
  isFile: boolean
  /** データ不一致の件数。接続が正常でも「接続済み」と出さないための入力 */
  mismatchCount?: number
}): ConnectionBadge {
  const { status, receive, http, isFile, mismatchCount = 0 } = input

  if (mismatchCount > 0) {
    return {
      kind: 'data-mismatch',
      label: 'データが不一致です / Data mismatch',
      detail: `このビルドで未対応の機能が ${mismatchCount} 件あります / ${mismatchCount} unsupported feature(s) in this build.`,
    }
  }

  if (status === 'error') return { kind: 'error', label: '未接続 / Disconnected' }
  if (status === 'initializing' || receive === 'connecting') {
    return { kind: 'connecting', label: '接続中 / Connecting' }
  }

  // 画面は出ているが、コメントを受け取れない(わんコメ未起動など)。起動すれば自動でつながる
  if (receive === 'disconnected') {
    return {
      kind: 'receive-lost',
      label: 'わんコメに接続できません / Cannot connect to OneComme',
      detail: 'わんコメを起動してください。起動するとつながります / Start OneComme; it will connect automatically.',
    }
  }

  // 受信はできるが、HTTP が使えない
  if (http === 'unavailable') {
    return {
      kind: 'http-limited',
      label: '一部の機能が使えません / Some features are unavailable',
      detail: isFile
        ? 'file:// で開いているため、投稿・枠の操作などは使えません(コメントの受信と表示は動作します) / Opened via file://: posting and frame actions are unavailable (receiving and display still work).'
        : 'わんコメの HTTP API に接続できません。投稿・枠の操作などが使えません / Cannot reach the OneComme HTTP API: posting and frame actions are unavailable.',
      autoHideMs: HTTP_LIMITED_HIDE_MS,
    }
  }

  return { kind: 'connected', label: '接続済み / Connected', autoHideMs: CONNECTED_HIDE_MS }
}
