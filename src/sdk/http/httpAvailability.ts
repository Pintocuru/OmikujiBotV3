// src/sdk/http/httpAvailability.ts
//
// わんコメの HTTP API(投稿・枠の操作・プラグイン同期など)が使えない環境の扱いを、ここに集める。
// - file:// で開いたときは HTTP に届かない(WebSocket の受信は使える)ので、HTTP を使う機能は試さずに利用不可として扱う
// - ただしエディター内の GeneratorView 経由では、Chrome から HTTP に届くため例外的に試す
// - 利用者への通知は、機能ごとに1回だけ(繰り返し警告を出し続けない)。通知の出し方は画面側が reporter で決める
//   (sdk は画面を知らない)
import { isFileProtocol } from '@/common/AppEnv'

/** HTTP が使えない環境で、HTTP を使おうとしたときのエラー(失敗の原因が分かるよう、通常のエラーと区別する) */
export class HttpUnavailableError extends Error {
  constructor() {
    super('この環境ではわんコメの HTTP API を使えません(file:// で開いています)')
    this.name = 'HttpUnavailableError'
  }
}

let httpAttemptOverride = false

/** エディター内の GeneratorView のように、file:// でも HTTP を試してよい画面から有効化する */
export function setHttpAttemptOverride(enabled: boolean): void {
  httpAttemptOverride = enabled
}

/** わんコメの HTTP API が使えない環境か */
export function isHttpUnavailable(): boolean {
  return isFileProtocol && !httpAttemptOverride
}

type HttpUnavailableReporter = (feature: string) => void

let reporter: HttpUnavailableReporter | null = null
const reported = new Set<string>()

/** 「この機能は使えません」を利用者に伝える関数を登録する(generator なら右下の通知) */
export function setHttpUnavailableReporter(fn: HttpUnavailableReporter | null): void {
  reporter = fn
}

/**
 * 利用不可の機能を、利用者に伝える。同じ機能については、最初の1回だけ(以降は何もしない)
 * @param feature 機能の名前(通知の文言に使う。例: 'わんコメへの投稿')
 */
export function reportHttpUnavailable(feature: string): void {
  if (reported.has(feature)) return
  reported.add(feature)
  console.info(`[HTTP] ${feature}は、この環境(file://)では使えません`)
  try {
    reporter?.(feature)
  } catch (error) {
    console.error('[httpAvailability] 通知でエラー:', error)
  }
}

/** テスト用: 通知済みの記録を消す */
export function resetHttpUnavailableReports(): void {
  reported.clear()
}
