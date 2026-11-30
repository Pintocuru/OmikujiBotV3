// src/editor/parts/ColorPicker/parseAiColors.ts
// 生成AIの回答から4色(JSON)を取り出す。
// コードフェンスや前後の説明文が付いていても、最初の { から最後の } までを読む。
import type { ColorSet } from './presets'

const HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/

// #RGB は #RRGGBB に展開し、大文字にそろえる(<input type="color"> は6桁のみ受け付ける)
const normalizeHex = (v: unknown): string | null => {
  if (typeof v !== 'string') return null
  const s = v.trim()
  if (!HEX_RE.test(s)) return null
  const hex = s.length === 4 ? `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}` : s
  return hex.toUpperCase()
}

/** 読み取れなければ null(4色すべてが #RGB / #RRGGBB で揃っているときだけ成功) */
export const parseAiColors = (raw: string): ColorSet | null => {
  const start = raw.indexOf('{')
  const end = raw.lastIndexOf('}')
  if (start === -1 || end <= start) return null

  let parsed: unknown
  try {
    parsed = JSON.parse(raw.slice(start, end + 1))
  } catch {
    return null
  }
  if (typeof parsed !== 'object' || parsed === null) return null

  const o = parsed as Record<string, unknown>
  const name = normalizeHex(o.name)
  const text = normalizeHex(o.text)
  const background = normalizeHex(o.background)
  const accent = normalizeHex(o.accent)
  if (!name || !text || !background || !accent) return null

  return { name, text, background, accent }
}
