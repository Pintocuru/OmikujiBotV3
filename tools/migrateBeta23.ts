// tools/migrateBeta23.ts
//
// 一回限りの変換ツール: beta23 の形式変更(destination / lottery.trigger / message step の slots と post)
//   npm run migrate:beta23                    本体と Product(products/)のプリセットを書き換える
//   npm run migrate:beta23 -- --check         書き換えず、変換対象と要確認 step を報告する
//   npm run migrate:beta23 -- <dir|file>...   対象を指定する
//
// - 対象: dataVersion が 3 以上の JSON。v2 以前は読み込み時の変換(v2ToV3)を通るので触らない
// - 変換の要否はフィールドの有無で判定する (何度実行しても結果は変わらない)
// - 保存形式は、インデント・改行コード・末尾改行・キーの順序を保つ
// - 投稿 ON にするのは commentBubble の step だけ。ほかの UI の message は落として、原文を報告する

import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'

/** 変換後の dataVersion (package.json の data_version と同じ値) */
const NEW_DATA_VERSION = 3.000005

type Obj = Record<string, unknown>
const isObj = (v: unknown): v is Obj => !!v && typeof v === 'object' && !Array.isArray(v)
const values = (v: unknown): Obj[] => (Array.isArray(v) ? v : isObj(v) ? Object.values(v) : []).filter(isObj)

/** キーの順序を保ったまま、from を to に置き換える (to が undefined なら削除) */
const replaceKey = (o: Obj, from: string, to?: [string, unknown]): void => {
  const entries = Object.entries(o)
  for (const key of Object.keys(o)) delete o[key]
  for (const [key, value] of entries) {
    if (key !== from) o[key] = value
    else if (to) o[to[0]] = to[1]
  }
}

type MigrationReport = { changes: number; notes: string[]; errors: string[] }

/** data を直接書き換える */
function migrateBeta23(data: Obj): MigrationReport {
  const report: MigrationReport = { changes: 0, notes: [], errors: [] }

  for (const [category, events] of Object.entries(isObj(data.events) ? data.events : {})) {
    for (const event of values(events)) {
      if (!('mikujiKey' in event) && !('scenarioKey' in event)) continue
      const { mikujiKey, scenarioKey, cooldownSeconds } = event
      if (mikujiKey && scenarioKey) {
        report.errors.push(`events.${category}.${String(event.key)}: mikujiKey と scenarioKey の両方があります`)
        continue
      }
      const destination = mikujiKey
        ? { kind: 'mikuji', key: mikujiKey }
        : scenarioKey
          ? { kind: 'scenario', key: scenarioKey, ...(cooldownSeconds === undefined ? {} : { cooldownSeconds }) }
          : null
      const first = 'mikujiKey' in event ? 'mikujiKey' : 'scenarioKey'
      replaceKey(event, first, ['destination', destination])
      delete event.mikujiKey
      delete event.scenarioKey
      delete event.cooldownSeconds
      report.changes++
    }
  }

  const assets = isObj(data.assets) ? data.assets : {}
  for (const box of values(assets.mikuji)) {
    for (const item of values(box.omikuji)) {
      const lottery = item.lottery
      if (!isObj(lottery) || !('criteria' in lottery)) continue
      replaceKey(lottery, 'criteria', ['trigger', lottery.criteria])
      report.changes++
    }
  }

  for (const [scenarioKey, scenario] of Object.entries(isObj(assets.scenarios) ? assets.scenarios : {})) {
    for (const step of values(isObj(scenario) ? scenario.steps : undefined)) {
      // kind 省略は message step
      if ((step.kind ?? 'message') !== 'message' || !('message' in step)) continue
      const uiKey = typeof step.uiKey === 'string' ? step.uiKey : 'commentBubble'
      const message = typeof step.message === 'string' ? step.message : ''
      if (uiKey === 'commentBubble') {
        step.slots = { ...(isObj(step.slots) ? step.slots : {}), message }
        replaceKey(step, 'message', ['post', message !== ''])
      } else {
        if (message) {
          report.notes.push(`scenarios.${scenarioKey}.steps.${String(step.id)} (${uiKey}): ${JSON.stringify(message)}`)
        }
        replaceKey(step, 'message', ['post', false])
      }
      report.changes++
    }
  }

  return report
}

function collectJson(path: string, out: string[]): void {
  if (statSync(path).isDirectory()) {
    for (const name of readdirSync(path)) {
      if (name !== 'node_modules' && name !== '.git') collectJson(join(path, name), out)
    }
  } else if (path.endsWith('.json') && !/(^|[\\/])package(-lock)?\.json$/.test(path)) {
    out.push(path)
  }
}

function main(args: string[]): void {
  const checkOnly = args.includes('--check')
  const targets = args.filter((a) => !a.startsWith('--'))
  const files: string[] = []
  for (const root of targets.length > 0 ? targets : ['server/presets', 'products/server/presets']) {
    if (existsSync(root)) collectJson(resolve(root), files)
  }

  let changedFiles = 0
  let changes = 0
  const notes: string[] = []
  const errors: string[] = []

  for (const file of files.sort()) {
    const text = readFileSync(file, 'utf-8')
    const name = relative(process.cwd(), file)
    let data: unknown
    try {
      data = JSON.parse(text.replace(/^\uFEFF/, ''))
    } catch {
      errors.push(`${name}: JSON として読めません`)
      continue
    }
    const meta = isObj(data) && isObj(data.meta) ? data.meta : undefined
    const version = meta?.dataVersion
    if (!isObj(data) || !meta || typeof version !== 'number' || version < 3) continue

    const report = migrateBeta23(data)
    notes.push(...report.notes.map((n) => `${name}: ${n}`))
    errors.push(...report.errors.map((e) => `${name}: ${e}`))
    // エラーがあるファイルは書き換えない
    if (report.errors.length > 0 || (report.changes === 0 && version >= NEW_DATA_VERSION)) continue

    meta.dataVersion = NEW_DATA_VERSION
    changedFiles++
    changes += report.changes
    console.log(`${checkOnly ? '[check] ' : ''}${name}: ${report.changes} 件`)
    if (checkOnly) continue
    const indent = text.match(/\n([ \t]+)/)?.[1]
    const eol = text.includes('\r\n') ? '\r\n' : '\n'
    const json = JSON.stringify(data, null, indent).replace(/\n/g, eol)
    writeFileSync(file, json + (text.endsWith('\n') ? eol : ''), 'utf-8')
  }

  console.log(`\n対象 ${changedFiles} ファイル / ${changes} 件`)
  if (notes.length > 0)
    console.warn(`\n投稿 OFF にして message を落とした step (${notes.length} 件):\n${notes.join('\n')}`)
  if (errors.length > 0) {
    console.error(`\nエラー (${errors.length} 件):\n${errors.join('\n')}`)
    process.exitCode = 1
  }
}

main(process.argv.slice(2))
