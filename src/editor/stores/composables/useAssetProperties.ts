// src/editor/stores/composables/useAssetProperties.ts
import { AssetCategoryType, AssetCategoryDataMap } from '@/types/OmikujiData'
import { useAssetCRUD } from './useAssetCRUD'

/**
 * Assets専用のプロパティ更新機能
 */
export function useAssetProperties(assetCRUD: ReturnType<typeof useAssetCRUD>) {
  const updateAssetProperty = <C extends AssetCategoryType, K extends keyof AssetCategoryDataMap[C]>(
    category: C,
    key: string,
    propertyKey: K,
    value: AssetCategoryDataMap[C][K]
  ) => {
    assetCRUD.updateAsset(category, key, {
      [propertyKey]: value,
    } as unknown as Partial<AssetCategoryDataMap[C]>)
  }

  return {
    updateAssetProperty,
  }
}
