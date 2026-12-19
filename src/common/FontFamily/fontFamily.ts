// src/common/FontFamily/fontFamily.ts
import { fontFamilyMap } from '@/maps/OmikujiData'
import { FontFamilyType } from '@/types/OmikujiData'

const loadedFonts = new Set<string>()

/**
 * フォントのクラス名を返す。
 * googleFontsUrl が設定されている場合、未読み込みなら <link> を動的挿入する(副作用あり。同じフォントは 1 回だけ)。
 */
export const resolveFontFamilyClass = (font?: FontFamilyType): string => {
  if (font === undefined) return ''
  const entry = fontFamilyMap[font] ?? fontFamilyMap.default
  if (entry.googleFontsUrl && !loadedFonts.has(font)) {
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = entry.googleFontsUrl
    // 読み込みに失敗したら、次回また試せるようにする
    link.addEventListener('error', () => {
      loadedFonts.delete(font)
      link.remove()
    })
    document.head.appendChild(link)
    loadedFonts.add(font)
  }
  return entry.className ?? ''
}

/** @deprecated composable ではないため resolveFontFamilyClass に改名した。Product 側の移行が終わるまでの別名 */
export const useFontFamily = resolveFontFamilyClass
