// src/common/buildValidation/guardedAsyncComponent.ts
import { defineAsyncComponent, type Component } from 'vue'
import DataMismatchNotice from './DataMismatchNotice.vue'
import type { UnsupportedKey } from './validateAgainstBuild'

/**
 * defineAsyncComponent に「データ不一致」表示の保険を付ける
 * - 動的 import の失敗はそのまま errorComponent(DataMismatchNotice)に流す
 *   (データ不一致と決めつけず、汎用の読み込み失敗として表示される)
 */
export const defineGuardedAsyncComponent = (loader: () => Promise<{ default: Component }>, target: UnsupportedKey) =>
  defineAsyncComponent({
    loader: async () => {
      void target
      try {
        return await loader()
      } catch (error) {
        // 本当の原因(構文エラー・チャンク読み込み失敗など)が見えなくなるため、握りつぶさずに記録する
        console.error('[buildValidation] ローダーの読み込みに失敗しました:', error)
        throw error
      }
    },
    errorComponent: DataMismatchNotice,
    delay: 0,
  })
