// src/console/log/GameLog/composables/useMockGameLogs.ts
// 開発サーバー用: ゲームの記録にテストデータを追加する
// 本番 (わんコメのプラグイン) では GameRanking が append-game-log を呼ぶが、開発サーバーには呼び手がいないため、ここで代わりに呼ぶ
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { gameStateApi } from '@/manager/services/gameStateApi'
import { errorMessageOf } from '@/console/common/composables/useConsoleRefresh'

export function useMockGameLogs() {
  const { data } = storeToRefs(useOmikujiStore())
  const adding = ref(false)
  const mockError = ref('')

  /**
   * テストデータを追加し、追加した配信の ID と eventKey を返す (失敗したら null)
   * - 記録先の配信はサーバーが決める (開発サーバーは meta が来ないので、その日の配信外ファイルになる)
   * - eventKey を選んでいればそこへ、なければテスト用の eventKey に追加する
   * - 同じ配信ファイルへの追記は、サーバーが順番に処理するため、1件ずつ送る
   */
  const addMockGameLogs = async (eventKey: string | null) => {
    if (adding.value) return null
    adding.value = true
    mockError.value = ''

    try {
      // テストデータの作成は開発サーバーでしか使わないので、本番のビルドに含めないよう、使うときに読み込む
      const { buildMockGameLogs, MOCK_EVENT_KEY, MOCK_GAME_LOG_COUNT } = await import('../scripts/mockGameLog')
      const targetEventKey = eventKey ?? MOCK_EVENT_KEY
      let streamId: string | null = null
      for (const log of buildMockGameLogs(MOCK_GAME_LOG_COUNT, data.value.settings.editor.locale)) {
        streamId = (await gameStateApi.appendGameLog(targetEventKey, log)).streamId
      }
      return streamId ? { streamId, eventKey: targetEventKey } : null
    } catch (error) {
      mockError.value = errorMessageOf(error)
      return null
    } finally {
      adding.value = false
    }
  }

  return { adding, mockError, addMockGameLogs }
}
