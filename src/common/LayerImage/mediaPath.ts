// src/common/LayerImage/mediaPath.ts

/** 動画として扱う拡張子 */
const videoExtensions = ['webm', 'mp4']

/** パスの拡張子 (ドットなし・小文字)。クエリ文字列 (?v= 等) は無視する。無ければ空文字 */
const getPathExtension = (path: string): string => {
  const match = /\.([^./\\?#]+)(?:[?#].*)?$/.exec(path)
  return match ? match[1].toLowerCase() : ''
}

/** パスが動画か (拡張子で判定。表示 (MediaLayer) と読み込み確認 (probeMedia) が使う) */
export const isVideoPath = (path: string): boolean => videoExtensions.includes(getPathExtension(path))
