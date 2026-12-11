// src/console/control/UsersConsole/composables/useMockUsers.ts
// 開発サーバー用: コメント由来のテスト用ユーザーを追加する
// 本番 (わんコメのプラグイン) ではコメントでユーザーが増えるが、開発サーバーにはコメントが来ないため、ここで代わりに追加する
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { userStatsApi } from '@/manager/services/userStatsApi'
import { errorMessageOf } from '@/console/common/composables/useConsoleRefresh'

export function useMockUsers() {
  const { data } = storeToRefs(useOmikujiStore())
  const adding = ref(false)
  const mockError = ref('')

  /** テスト用ユーザーを追加する (成功したら true) */
  const addMockUsers = async (): Promise<boolean> => {
    if (adding.value) return false
    adding.value = true
    mockError.value = ''
    try {
      // テストデータの作成は開発サーバーでしか使わないので、本番のビルドに含めないよう、使うときに読み込む
      const { buildMockUsers, MOCK_USER_COUNT } = await import('../scripts/mockUsers')
      await userStatsApi.seedMockUsers(buildMockUsers(MOCK_USER_COUNT, data.value.settings.editor.locale))
      return true
    } catch (error) {
      mockError.value = errorMessageOf(error)
      return false
    } finally {
      adding.value = false
    }
  }

  return { adding, mockError, addMockUsers }
}
