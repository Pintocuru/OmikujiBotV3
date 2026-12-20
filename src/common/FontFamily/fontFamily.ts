// src/common/FontFamily/fontFamily.ts
import type { CSSProperties } from 'vue'
import { fontFamilyMap } from '@/maps/OmikujiData'
import { FontFamilyType } from '@/types/OmikujiData'

const loadedFonts = new Set<FontFamilyType>()

/**
 * Google Fonts を読み込む(副作用あり。未読み込みなら <link> を動的挿入する。同じフォントは 1 回だけ)
 */
export const loadFontFamily = (font: FontFamilyType) => {
  const entry = fontFamilyMap[font]
  if (!entry?.googleFontsUrl || loadedFonts.has(font)) return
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

/**
 * フォントを当てる style を返す(読み込みはしない)
 */
export const getFontStyle = (font?: FontFamilyType): CSSProperties => {
  const entry = fontFamilyMap[font ?? 'default'] ?? fontFamilyMap.default
  return {
    fontFamily: entry.family || undefined,
    fontWeight: entry.weight,
  }
}

/**
 * フォントを読み込み、当てる style を返す。`:style="resolveFontFamilyStyle(fontFamily)"` の形で使う
 * font が undefined のときは何も読み込まず、style も空
 */
export const resolveFontFamilyStyle = (font?: FontFamilyType): CSSProperties => {
  if (font === undefined) return {}
  loadFontFamily(font)
  return getFontStyle(font)
}
