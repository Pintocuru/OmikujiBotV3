// src/generator/scripts/Notice/showNotice.ts
// 配信画面の右下の通知(NoticeWidget)を出す関数
import { useAppStore } from '@/generator/stores/useAppStore'
import { NOTICE_DISPLAY_MS } from '@/generator/GeneratorConstants'
import { pushNotice } from '@/common/Notice/noticeState'
import type { OmikujiNoticeType } from '@/types/OmikujiData'

/**
 * クールダウンでブロックされたことを知らせる。
 * 残り秒は 0.1 秒単位に切り上げる(「あと0.0秒」にならないようにするため)
 */
export function showCooldownBlockNotice(userName: string, remainingSeconds: number): void {
  if (!useAppStore().data.settings.generator.showCooldownNotice) return
  const seconds = (Math.ceil(remainingSeconds * 10) / 10).toFixed(1)
  pushNotice({
    kind: 'cooldown',
    scope: 'stage',
    title: `${userName}がブロックされました(あと${seconds}秒)`,
    durationMs: NOTICE_DISPLAY_MS.cooldown,
  })
}

/**
 * 実行時のエラーを知らせる(読み上げもわんコメへの投稿もしない)。
 * 設定で切り替えず、常に表示する(何も出ないまま止まるより、気づけるほうがよいため)。
 * 同じ文言が続いた場合は 1 件にまとめて表示する。
 * 繰り返し起きうるエラーはこちらを使う。1 回しか起きないエラーは postSystemMessage で伝える。
 */
export function showErrorNotice(message: string): void {
  pushNotice({ kind: 'error', scope: 'stage', title: message, durationMs: NOTICE_DISPLAY_MS.error })
}

/**
 * control アイテムに設定された通知を、すぐに表示する(title が空なら何も出さない)。
 * <<...>> / [[...]] は置換しない。同じ文言はまとめて表示される(pushNotice)
 */
export function showControlNotice(notice: OmikujiNoticeType): void {
  if (!notice.title) return
  pushNotice({
    kind: notice.kind,
    scope: 'stage',
    title: notice.title,
    text: notice.text || undefined,
    durationMs: NOTICE_DISPLAY_MS.control,
  })
}

/**
 * HTTP が使えない環境(file://)で、その機能が使えないことを知らせる(setHttpUnavailableReporter に登録して使う)。
 * 同じ機能については httpAvailability 側で1回しか呼ばれないので、繰り返し出続けない
 */
export function showHttpUnavailableNotice(feature: string): void {
  pushNotice({
    kind: 'warning',
    scope: 'stage',
    title: `${feature}は使えません`,
    text: 'file:// で開いているため、わんコメの HTTP が使えません (コメントの受信と表示は動作します)',
    durationMs: NOTICE_DISPLAY_MS.error,
  })
}

/**
 * 例外を、通知に出す短い文字列にする
 */
export function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}
