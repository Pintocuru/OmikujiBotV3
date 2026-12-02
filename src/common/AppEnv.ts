// src/common/AppEnv.ts

/**
 * アセットのフォルダ名 (ビルド後の root 直下: images/ と sounds/)
 * 開発時もビルド後も同じ名前で配信される (開発時は tools/viteConfig/*AssetsPlugin.ts が対応)
 */
export const IMAGE_DIR = 'images' as const
export const SOUND_DIR = 'sounds' as const

/**
 * image パスディレクトリ
 */
const imageBaseUrl = import.meta.env?.VITE_IMAGE_BASE_URL || `./${IMAGE_DIR}/`
export const getImagePath = (profileImage?: string) => {
  return profileImage ? `${imageBaseUrl}${profileImage}` : ''
}

/**
 * sound パス (ベースからの相対。実際の URL は playSound が assetBase を前置して作る)
 */
export const getSoundPath = (relativePath?: string) => {
  return relativePath ? `${SOUND_DIR}/${relativePath}` : ''
}

/**
 * file:// で開かれているか(この場合、わんコメの HTTP API には届かない。WebSocket の受信は使える)
 */
export const isFileProtocol = typeof location !== 'undefined' && location.protocol === 'file:'

/**
 * developer mode
 */
export const isDev = import.meta.env?.VITE_IS_DEV === 'true'

/**
 * Product プリセットを Manager に表示するか (開発用。本番ビルドでは isDev が false なので常に false)
 * .env.development に VITE_SHOW_PRODUCT_PRESETS=true を書く
 */
export const showProductPresets = isDev && import.meta.env?.VITE_SHOW_PRODUCT_PRESETS === 'true'

/**
 * プラグイン
 */
export const PLUGIN_KEY = 'OmikujiBotPlugin'
export const PLUGIN_NAME = 'おみくじBOT プラグイン'
export const SERVER_PLUGIN_URL = `http://localhost:11180/api/plugins/${PLUGIN_KEY}`
export const SERVER_EXPRESS_URL = 'http://localhost:3001/api'
