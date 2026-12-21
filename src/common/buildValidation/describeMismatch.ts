// src/common/buildValidation/describeMismatch.ts
// 「データ不一致」を、開発者向けに「どこから来た要求か」「どう直すか」つきで説明する(日本語固定)
// - 配信画面のコンソール(console.error)と、パッケージの register.test.ts が使う
// - 利用者向けの文言(i18n)は validateAgainstBuild の formatBuildMismatchMessage
import type { RequirementOrigin, UnsupportedKey } from './collectRequirements'
import { getRegisteredLayoutKeys, getRegisteredUiKinds } from '@/ui/uiRegistry'
import { getRegisteredGameScriptKeys } from '@/games/gameScriptRegistry'

/** 出所を並べる最大数(これを超えた分は「他N件」にまとめる) */
const MAX_LISTED_ORIGINS = 5

const scenarioLabel = (origin: Exclude<RequirementOrigin, { from: 'settings' | 'layout' }>): string => {
  const name = origin.scenarioName ? `「${origin.scenarioName}」` : ''
  const id = origin.scenarioId ? `(id: ${origin.scenarioId})` : ''
  return `シナリオ${name}${id}`
}

const describeOrigin = (origin: RequirementOrigin): string => {
  switch (origin.from) {
    case 'settings':
      return 'ui.settings に設定がある'
    case 'layout':
      return 'ui.layout に指定されている'
    case 'messageStep':
      return `${scenarioLabel(origin)}の message step(step id: ${origin.stepId ?? '?'})が宛先にしている`
    case 'gameScriptStep':
      return `${scenarioLabel(origin)}の gameScript step(step id: ${origin.stepId ?? '?'})が使っている`
  }
}

const listOrNone = (keys: readonly string[]): string => (keys.length > 0 ? keys.join(', ') : '(なし)')

/** 対処の説明。種別と出所ごとに、何を直せばよいかを示す */
const describeRemedy = ({ type, key, origins = [] }: UnsupportedKey): string[] => {
  if (type === 'ui') {
    const lines = [`登録済みの UI: ${listOrNone(getRegisteredUiKinds())}`]
    if (origins.some((o) => o.from === 'messageStep')) {
      lines.push(
        `対処A: データ側 … message step の宛先(uiKey)を、登録済みの UI に変える、またはその step を消す`,
        `対処B: パッケージ側 … レイアウトの uis に "${key}" を追加し(レイアウトの Vue にも表示部品を置く)、` +
          `セットを持つ UI なら manifest.componentSets にも書く`,
        `対処C: 表示せず、わんコメへの投稿・読み上げだけが目的なら、manifest.postOnlyUis に "${key}" を書く` +
          `(レイアウトの uis には置かない。投稿は uiKey を見ないため、そのまま喋る)`
      )
    } else {
      lines.push(
        `対処: レイアウトの uis に "${key}" を追加する(レイアウトの Vue にも表示部品を置く)。` +
          `使わないなら、データの ui.settings から "${key}" を消す`
      )
    }
    lines.push('※ manifest.componentSets だけに書いても直らない(レイアウトの uis に無い UI は、起動時に例外になる)')
    return lines
  }
  if (type === 'layout') {
    return [
      `登録済みのレイアウト: ${listOrNone(getRegisteredLayoutKeys())}`,
      `対処: manifest.layouts に "${key}" のレイアウト定義を追加する。使わないなら、データの ui.layout を登録済みのものに変える`,
    ]
  }
  return [
    `登録済みの gameScript: ${listOrNone(getRegisteredGameScriptKeys())}`,
    `対処: manifest.games に "${key}" の定義(defineGameScript)を追加する。使わないなら、その gameScript step を消す`,
  ]
}

/**
 * 未対応キーごとの説明(1 キー = 複数行の文字列)。問題がなければ空配列
 * - 出所があれば「どの step が要求したか」まで示す
 */
export const describeUnsupportedForDeveloper = (items: readonly UnsupportedKey[]): string[] =>
  items.map((item) => {
    const lines = [`- ${item.type} "${item.key}" はこのビルドで未登録`]
    const origins = item.origins ?? []
    if (origins.length === 0) lines.push('  要求の出所: 不明(出所を持たない経路で検出)')
    else {
      lines.push('  要求の出所:')
      for (const origin of origins.slice(0, MAX_LISTED_ORIGINS)) lines.push(`    - ${describeOrigin(origin)}`)
      if (origins.length > MAX_LISTED_ORIGINS) lines.push(`    - 他 ${origins.length - MAX_LISTED_ORIGINS} 件`)
    }
    for (const line of describeRemedy(item)) lines.push(`  ${line}`)
    return lines.join('\n')
  })
