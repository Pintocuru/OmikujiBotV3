// src/plugin/plugin.ts
import { OnePlugin, PluginRequest, PluginResponse } from '@onecomme.com/onesdk/types/Plugin'
import { APP_VERSION } from '@/version'
import { processOmikenComment } from '@/sdk/subscribe/OmikenComment/OmikenCommentProcessor'
import { postSystemMessage } from '@/sdk/post/PostOneComme'
import { PLUGIN_KEY, PLUGIN_NAME } from '@/common/AppEnv'
import { pluginRequest } from '@server/adapters/pluginAdapter'
import { recordUserComment, resetCommentUsers } from '@server/core/services/userListService'
import { recordServiceMeta } from '@server/core/services/streamActivityService'
import { registerProductRoutesOnce } from '@server/core/productRoutes'
import { registerProductCommentFiltersOnce, runCommentFilters } from '@server/core/commentFilters'

// Product独自のAPIルートとコメントフィルターを登録する。products/ が無いビルドでは glob が空になり、何も登録しない
const productRoutes = import.meta.glob<{
  registerPrivateServerRoutes: () => void
  registerPrivateCommentFilters?: () => void
}>('../../products/server/registerPrivateRoutes.ts', { eager: true })
registerProductRoutesOnce(Object.values(productRoutes).map((module) => module.registerPrivateServerRoutes))
registerProductCommentFiltersOnce(
  Object.values(productRoutes).map((module) => module.registerPrivateCommentFilters)
)

const plugin: OnePlugin = {
  name: `${PLUGIN_NAME}`,
  uid: PLUGIN_KEY,
  version: APP_VERSION,
  author: 'Pintocuru',
  url: 'https://pintocuru.booth.pm/items/8025642',
  permissions: ['filter.comment', 'clear', 'meta'],
  defaultState: {},

  async init(_api, _initialData) {
    try {
      postSystemMessage(`【${PLUGIN_NAME}】を起動しました`, { username: '__INFO__' })
    } catch (error) {
      console.error('Plugin initialization failed:', error)
      postSystemMessage(`プラグインの初期化に失敗しました: ${error}`, { username: 'error' })
      throw error
    }
  },

  async filterComment(comment, _service, userData) {
    // filterComment 時点では回数の meta が付いていないため、総合数は userData.tc + 1 で補う
    const omiken = processOmikenComment(comment, userData)
    if (!omiken) return comment

    // コメントしたユーザーを、サーバーのユーザーリスト (LiveConsole 用) に記録する
    // 記録はフィルターより前なので、名簿には原文が残る
    recordUserComment(omiken)

    // Product が登録したコメントフィルターを実行する (未登録ならそのまま返る)
    return runCommentFilters(comment, omiken)
  },

  // - clear: わんコメの「クリア」で、コメント由来のユーザーリストを空にする (手動の操作結果・手動ユーザーは残す)
  // - meta: 配信 (枠) の状態。枠ごとのコメント数・ギフト金額の集計 (枠管理) に、そのまま渡す
  subscribe(type, ...args) {
    if (type === 'clear') resetCommentUsers()
    else if (type === 'meta') recordServiceMeta(args[0])
  },

  async request(req: PluginRequest): Promise<PluginResponse> {
    return await pluginRequest(req)
  },
  destroy() {
    postSystemMessage(`【${PLUGIN_NAME}】を終了しました`, { username: '__INFO__' })
  },
}

export default plugin
