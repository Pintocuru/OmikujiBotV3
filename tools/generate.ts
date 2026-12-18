// tools/generate.ts
// jsonデータ作成用(あとで消すかも)
// 実行: npx tsx tools/generate.ts
import { writeFileSync } from 'node:fs'

const FORTUNES: { base: number; label: string }[] = [
  { base: 10, label: '大吉' },
  { base: 20, label: '吉' },
  { base: 30, label: '中吉' },
  { base: 40, label: '小吉' },
  { base: 50, label: '末吉' },
  { base: 60, label: '凶' },
  { base: 70, label: '大凶' },
]

const CATEGORIES = ['願事', '待人', '失物', '旅行', '商売', '学問', '争事', '恋愛', '病気']

// Firestore 風ランダム ID（URL-safe 21 文字）
function randomId(len = 21): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
  const bytes = new Uint8Array(len)
  crypto.getRandomValues(bytes)
  let out = ''
  for (let i = 0; i < len; i++) out += chars[bytes[i] % chars.length]
  return out
}

type Detail = {
  id: string
  key: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
  order: number
  isEnabled: boolean
  tagColor: string
  tags: string[]
  values: string[]
}

const now = new Date().toISOString()
const result: Record<string, Detail> = {}
let order = 30

for (const { base, label } of FORTUNES) {
  CATEGORIES.forEach((category, i) => {
    const num = base + i + 1
    const key = `ShoshunDetail${String(num).padStart(3, '0')}`
    result[key] = {
      id: randomId(),
      key,
      name: `おみくじカテゴリ:${category} ${label}`,
      description: '',
      createdAt: now,
      updatedAt: now,
      order: order++,
      isEnabled: true,
      tagColor: 'primary',
      tags: [],
      values: [],
    }
  })
}

console.log(JSON.stringify(result, null, 2))

writeFileSync('shoshun-details.json', JSON.stringify(result, null, 2), 'utf8')
