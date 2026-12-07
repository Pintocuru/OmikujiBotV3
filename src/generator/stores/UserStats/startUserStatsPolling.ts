// src/generator/stores/UserStats/startUserStatsPolling.ts
import { userStatsApi } from '@/manager/services/userStatsApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import type { UserStatsControlSync } from './UserStatsControlSync'
import { USER_STATS_POLL_INTERVAL_MS } from '@/generator/GeneratorConstants'
import { isHttpUnavailable } from '@/sdk/http/httpAvailability'

// Pinia ストア経由だと private メンバーが型に合わなくなるため、必要なメンバーだけで受ける
type UserStatsSync = Pick<UserStatsControlSync, 'revision' | 'apply' | 'applyRoster' | 'restoreManualUsers'>

/**
 * サーバーの操作結果 (load-user-stats) を、前回の revision 付きでポーリングして取り込む
 * - サーバー (プラグイン) がない・つながらないときは、静かに無視して、次の周期でもう一度試す
 * - HTTP が使えない環境 (file://) では始めない(LiveConsole の操作の取り込みだけが使えない。通知は出さず、コンソールに記す)
 * - 戻り値は、ポーリングを止める関数
 */
export function startUserStatsPolling(
  sync: UserStatsSync,
  intervalMs = USER_STATS_POLL_INTERVAL_MS,
  options: { syncRoster?: boolean } = {}
): () => void {
  if (isHttpUnavailable()) {
    console.info('[HTTP] LiveConsole の操作の取り込みは、この環境(file://)では使えません')
    return () => undefined
  }

  let running = false // 前回の取得が終わる前に、次を始めない

  const tick = async () => {
    if (running) return
    running = true
    try {
      sync.apply(await userStatsApi.loadUserStats(sync.revision))
      sync.restoreManualUsers()
      // 開発サーバーではコメントが Generator に届かないため、サーバー側名簿も取り込む
      // (seed されたダミーユーザーへの操作結果を表示に反映するため)
      if (options.syncRoster) {
        const list = await userStatsApi.loadUsers()
        sync.applyRoster(list.users)
      }
    } catch (error) {
      // サーバーがない (OBS のみで使っているなど) ときは何もしない。
      // それ以外の失敗 (応答の形式が合わない等) は、黙って捨てると得点・優勝が止まった理由が分からなくなるため記録する
      if (!(error instanceof ConnectionError))
        console.error('[UserStatsPolling] 操作結果の取り込みに失敗しました:', error)
    } finally {
      running = false
    }
  }

  void tick()
  const timer = setInterval(() => void tick(), intervalMs)
  return () => clearInterval(timer)
}
