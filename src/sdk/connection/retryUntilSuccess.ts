// src/sdk/connection/retryUntilSuccess.ts

/**
 * 成功するまで、間隔を倍々に広げながら裏で再試行する。
 * 最初の試行は呼び出し側で済ませておく前提なので、最初の再試行は initialMs 後。
 * OneSDK は一度つながったあとの再接続を自分で行う。これは「最初の接続に失敗したまま」を救うためのもの。
 * @returns 再試行をやめる関数
 */
export function retryUntilSuccess(
  attempt: () => Promise<boolean>,
  { initialMs = 2000, maxMs = 15000 }: { initialMs?: number; maxMs?: number } = {}
): () => void {
  let cancelled = false
  let delay = initialMs
  let timer: ReturnType<typeof setTimeout> | null = null

  const schedule = () => {
    timer = setTimeout(run, delay)
    delay = Math.min(delay * 2, maxMs)
  }

  const run = async () => {
    timer = null
    if (cancelled) return
    let ok = false
    try {
      ok = await attempt()
    } catch {
      ok = false
    }
    if (!cancelled && !ok) schedule()
  }

  schedule()
  return () => {
    cancelled = true
    if (timer) clearTimeout(timer)
    timer = null
  }
}
