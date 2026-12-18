// src/manager/composables/useOpenPackage.ts
import { storeToRefs } from 'pinia'
import { useOmikujiStore } from '@/editor/stores/useOmikujiStore'
import { useNavigationStore } from '@/editor/stores/useNavigationStore'
import { useManagerStore } from '@/manager/stores/useManagerStore'
import { generatorApi } from '@/manager/services/generatorApi'
import { ConnectionError } from '@/manager/services/baseApiClient'
import { notify } from '@/common/Notice/notify'
import { confirmDiscardChanges } from '@/editor/helpers/confirmDiscardChanges'
import { FILE_NAME } from '@server/core/constants'
import i18n from '@/i18n/editorI18n'

const t = (key: string, named?: Record<string, unknown>) => (named ? i18n.global.t(key, named) : i18n.global.t(key))

/**
 * packages に保存された設定(ジェネレーター用)を、編集データとして開く。
 * id を省略すると、omikujiData.js の meta.id のパッケージを開く。
 * 開けたら true、キャンセル・失敗なら false を返す。
 */
export const useOpenPackage = () => {
  const omikujiStore = useOmikujiStore()
  const { hasChanged } = storeToRefs(omikujiStore)
  const navigationStore = useNavigationStore()
  const managerStore = useManagerStore()

  const openPackage = async (id: string | undefined = window.omikujiData?.meta.id): Promise<boolean> => {
    try {
      // 接続できないことと、パッケージが無いことを区別する
      const data = await generatorApi.loadGeneratorConfig(id, { rethrowConnectionError: true })
      if (!data) {
        const fileName = id ? `packages/${id}.json` : FILE_NAME.generator
        notify.warning(t('manager.messages.packageNotFound'), {
          text: t('manager.messages.packageMissingFile', { fileName }),
        })
        return false
      }

      // 読み込めると分かってから、変更があるなら確認する
      if (!(await confirmDiscardChanges(hasChanged.value))) return false

      if (!omikujiStore.loadData(data)) return false // 読み込み拒否(エラー表示済み)
      // パッケージはプリセットのファイルではないので、上書き保存の対象を外す
      managerStore.setSaveFileName()
      navigationStore.showTopPage()

      notify.success(t('manager.messages.packageLoaded'))
      return true
    } catch (error) {
      if (error instanceof ConnectionError) {
        notify.error(t('manager.messages.connectionError'), { text: t('manager.messages.connectionCheck') })
        return false
      }
      notify.error(t('manager.messages.openFailed'), { text: String(error) })
      return false
    }
  }

  return { openPackage }
}
