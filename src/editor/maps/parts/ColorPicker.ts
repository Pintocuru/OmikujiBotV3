// src/editor/maps/parts/ColorPicker.ts
export const colorFields = [
  { label: 'name', key: 'name' },
  { label: 'text', key: 'text' },
  { label: 'background', key: 'background' },
  { label: 'accent', key: 'accent' },
] as const

// 生成AIに渡す依頼文(固定)。末尾の「Theme:」の後ろに、利用者が雰囲気を書き足して使う。
// 言語を問わず通じる英語で持つ(JSON の { } を含むため i18n には置かない)
export const COLOR_AI_PROMPT = `Create a 4-color palette for a chat message display, based on the theme written at the end.

Colors:
- name: color of the character name
- text: color of the message text
- background: background color of the message
- accent: color of the border and underline

Rules:
- Use #RRGGBB format only.
- name and text must be easy to read on background (contrast ratio 4.5:1 or higher).
- Output only the JSON below, with no explanation and no other text.

{"name":"#RRGGBB","text":"#RRGGBB","background":"#RRGGBB","accent":"#RRGGBB"}

Theme: `
