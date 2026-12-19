// tools/migrateSlotsToNamed.ts
//
// 一回限りの変換ツール: message step の slots を slotN 形式 -> 名前付きに書き換え、dataVersion を上げる。
//   npm run migrate:slots                    本体と Product(products/)のプリセットを書き換える
//   npm run migrate:slots -- --check         書き換えず、変換対象と残る slotN を報告する
//   npm run migrate:slots -- <dir|file>...   対象を指定する
//
// - 対象: dataVersion が 3 以上 NEW_DATA_VERSION 未満の JSON。v2 以前は読み込み時の変換(v2ToV3)を通るので触らない
// - 変換表は、この変更時点の SlotMap を凍結したもの(アプリ側には旧形式の変換を持たない)
// - 変換表にない UI / 番号の slotN は、捨てずに残して報告する
// - 保存形式は保つ(テキスト上でキー名と dataVersion の数値だけを置換する。整形・並び順は変わらない)

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

/** 変換後の dataVersion (package.json の data_version と同じ値) */
const NEW_DATA_VERSION = 3.000003

/** uiKey -> slotN -> 名前 (凍結) */
const LEGACY_SLOT_NAMES: Record<string, Record<string, string>> = {
  gameRanking: { slot0: 'gameKey', slot1: 'listName', slot2: 'symbol', slot3: 'scoreText', slot4: 'score' },
  kujibikiPanel: { slot0: 'result', slot1: 'detail', slot2: 'subResult', slot3: 'subDetail' },
  characterStage: {
    slot0: 'seconds',
    slot1: 'xMin',
    slot2: 'xMax',
    slot3: 'yMin',
    slot4: 'yMax',
    slot5: 'scale',
    slot6: 'motion',
    slot7: 'clearPrevious',
    slot8: 'motionDuration',
    slot9: 'anchor',
  },
  // Product の UI
  liveClock: { slot0: 'message' },
  snipeTimer: { slot0: 'targetAt' },
  flashBanner: { slot0: 'defaultMessage' },
}

const LEGACY_KEY = /^slot[0-9]$/

// ---- 位置つき JSON パーサー(保存形式を変えず、キー名と数値だけをテキスト上で置換するため) ----
type Node =
  | { type: 'object'; props: { key: string; keyStart: number; keyEnd: number; value: Node }[] }
  | { type: 'array'; items: Node[] }
  | { type: 'value'; start: number; end: number; value: unknown }

function parseWithPositions(text: string): Node {
  let i = 0
  const ws = () => {
    while (i < text.length && /\s/.test(text[i])) i++
  }
  const str = (): { value: string; start: number; end: number } => {
    const start = i
    i++ // "
    while (text[i] !== '"') {
      if (i >= text.length) throw new Error('閉じていない文字列があります') // 壊れた JSON で無限ループしない
      i += text[i] === '\\' ? 2 : 1
    }
    i++
    return { value: JSON.parse(text.slice(start, i)) as string, start, end: i }
  }
  const val = (): Node => {
    ws()
    const c = text[i]
    if (c === '{') {
      i++
      const props: { key: string; keyStart: number; keyEnd: number; value: Node }[] = []
      ws()
      if (text[i] === '}') return (i++, { type: 'object', props })
      for (;;) {
        ws()
        const k = str()
        ws()
        i++ // :
        props.push({ key: k.value, keyStart: k.start, keyEnd: k.end, value: val() })
        ws()
        if (text[i++] === '}') return { type: 'object', props }
      }
    }
    if (c === '[') {
      i++
      const items: Node[] = []
      ws()
      if (text[i] === ']') return (i++, { type: 'array', items })
      for (;;) {
        items.push(val())
        ws()
        if (text[i++] === ']') return { type: 'array', items }
      }
    }
    const start = i
    if (c === '"') {
      const k = str()
      return { type: 'value', start, end: k.end, value: k.value }
    }
    while (i < text.length && !/[\s,}\]]/.test(text[i])) i++
    return { type: 'value', start, end: i, value: JSON.parse(text.slice(start, i)) as unknown }
  }
  return val()
}

const prop = (n: Node | undefined, key: string): Node | undefined =>
  n?.type === 'object' ? n.props.find((p) => p.key === key)?.value : undefined
const valueOf = (n: Node | undefined): unknown => (n?.type === 'value' ? n.value : undefined)

type Edit = { start: number; end: number; text: string }
type Report = { converted: number; leftover: string[] }

/** message step 1件の slots のキー名を置換する編集を作る */
function convertStep(step: Node, where: string, report: Report, edits: Edit[]): void {
  if (valueOf(prop(step, 'kind')) !== 'message') return
  const slots = prop(step, 'slots')
  if (slots?.type !== 'object') return
  const uiKey = typeof valueOf(prop(step, 'uiKey')) === 'string' ? (valueOf(prop(step, 'uiKey')) as string) : ''
  const table = LEGACY_SLOT_NAMES[uiKey]
  const used = new Set(slots.props.map((p) => p.key).filter((k) => !LEGACY_KEY.test(k)))
  for (const p of slots.props) {
    if (!LEGACY_KEY.test(p.key)) continue
    const name = table?.[p.key]
    if (name && !used.has(name)) {
      edits.push({ start: p.keyStart, end: p.keyEnd, text: JSON.stringify(name) })
      used.add(name)
      report.converted++
    } else {
      report.leftover.push(`${where} (uiKey: ${uiKey || '(なし)'}): ${p.key}`)
    }
  }
}

/** assets.scenarios[*].steps (Record でも配列でも) */
function convertData(root: Node, report: Report, edits: Edit[]): void {
  const scenarios = prop(prop(root, 'assets'), 'scenarios')
  if (scenarios?.type !== 'object') return
  for (const sc of scenarios.props) {
    const steps = prop(sc.value, 'steps')
    const list: [string, Node][] =
      steps?.type === 'array'
        ? steps.items.map((n, i) => [String(i), n])
        : steps?.type === 'object'
          ? steps.props.map((p) => [p.key, p.value])
          : []
    for (const [stepId, step] of list) convertStep(step, `scenarios.${sc.key}.steps.${stepId}`, report, edits)
  }
}

const applyEdits = (text: string, edits: Edit[]): string =>
  [...edits].sort((x, y) => y.start - x.start).reduce((t, e) => t.slice(0, e.start) + e.text + t.slice(e.end), text)

function collectJson(path: string, out: string[]): void {
  const st = statSync(path)
  if (st.isDirectory()) {
    for (const name of readdirSync(path)) {
      if (name === 'node_modules' || name === '.git') continue
      collectJson(join(path, name), out)
    }
  } else if (path.endsWith('.json') && !/(^|[\\/])package(-lock)?\.json$/.test(path)) {
    out.push(path)
  }
}

const args = process.argv.slice(2)
const checkOnly = args.includes('--check')
const targets = args.filter((a) => !a.startsWith('--'))
const roots = (targets.length > 0 ? targets : ['server/presets', 'products/server/presets'])
  .map((p) => resolve(p))
  .filter((p) => existsSync(p))

const files: string[] = []
for (const root of roots) collectJson(root, files)

let changedFiles = 0
let skipped = 0
let convertedTotal = 0
const leftoverAll: string[] = []

for (const file of files.sort()) {
  const text = readFileSync(file, 'utf-8')
  let root: Node
  try {
    root = parseWithPositions(text)
  } catch {
    continue
  }
  const dataVersionNode = prop(prop(root, 'meta'), 'dataVersion')
  const version = valueOf(dataVersionNode)
  if (dataVersionNode?.type !== 'value' || typeof version !== 'number') continue
  const name = relative(process.cwd(), file)
  if (version < 3 || version >= NEW_DATA_VERSION) {
    skipped++
    continue
  }

  const report: Report = { converted: 0, leftover: [] }
  const edits: Edit[] = []
  convertData(root, report, edits)
  edits.push({ start: dataVersionNode.start, end: dataVersionNode.end, text: String(NEW_DATA_VERSION) })

  convertedTotal += report.converted
  leftoverAll.push(...report.leftover.map((l) => `${name}: ${l}`))
  changedFiles++
  console.log(`${checkOnly ? '[check] ' : ''}${name}: slots ${report.converted} 件を変換`)
  if (!checkOnly) writeFileSync(file, applyEdits(text, edits), 'utf-8')
}

console.log(
  `\n対象 ${changedFiles} ファイル / slots ${convertedTotal} 件を変換 / 対象外(v2 以前・変換済み) ${skipped} ファイル`
)
if (leftoverAll.length > 0) {
  console.warn(`\n変換表にないため slotN のまま残したもの (${leftoverAll.length} 件):`)
  for (const l of leftoverAll) console.warn(`  ${l}`)
}
