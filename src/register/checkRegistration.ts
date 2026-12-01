// src/register/checkRegistration.ts
// 登録情報(loader・editor・アイコン・メタ・レイアウト対応表)の同期漏れを集める。
// registerAll / registerAllPrivate の後に呼ぶ。問題がなければ空配列を返す (テストから使う)
import { getRegisteredUiKinds, getRegisteredLayoutKeys } from '@/ui/uiRegistry'
import { uiLayoutMap, getLayoutUis } from '@/ui/uiLayoutMap'
import { getUiEditorEntries } from '@/editor/ui/uiEditorRegistry'
import { uiKindIcons } from '@/maps/OmikujiData'
import { getUiMessageSpec } from '@/types/generator/scripts/BotMessageSlotMap'
import { getRegisteredGameScriptKeys } from '@/games/gameScriptRegistry'
import { getGameScriptMeta } from '@/games/gameScriptMeta'
import { gameIcons, gameLinksMap } from '@/maps/games'
import { consoleViewMap } from '@/console/maps/ConsoleViewMap'
import { getConsoleViewLoader, getRegisteredConsoleViewLoaderKeys } from '@/console/consoleRegistry'

export const collectRegistrationProblems = (): string[] => {
  const problems: string[] = []

  // UI: 種別ごとに、アイコン・エディター・メッセージ仕様がそろっているか
  const uiKinds = getRegisteredUiKinds()
  const editors = getUiEditorEntries()
  for (const kind of uiKinds) {
    if (!uiKindIcons[kind]) problems.push(`UI ${kind}: アイコンが未登録`)
    const editor = editors[kind]
    if (!editor) problems.push(`UI ${kind}: エディターが未登録`)
    else if (editor.icon !== uiKindIcons[kind]) problems.push(`UI ${kind}: エディターのアイコンが登録順のずれで異なる`)
    if (!getUiMessageSpec(kind)) problems.push(`UI ${kind}: メッセージ仕様が未登録`)
  }
  for (const kind of Object.keys(editors)) {
    if (!uiKinds.includes(kind)) problems.push(`UI ${kind}: エディターだけが登録されている(loader がない)`)
  }

  // レイアウト: 対応表と登録の食い違い
  const layoutKeys = getRegisteredLayoutKeys()
  for (const layout of layoutKeys) {
    if (!getLayoutUis(layout)) problems.push(`レイアウト ${layout}: 対応表(uiLayoutMap)に未登録`)
  }
  for (const [layout, kinds] of Object.entries(uiLayoutMap)) {
    for (const kind of kinds ?? []) {
      if (!uiKinds.includes(kind)) problems.push(`レイアウト ${layout}: 対応表の UI ${kind} が未登録`)
    }
  }

  // ゲームスクリプト: loader・meta・アイコン・リンクがそろっているか
  for (const key of getRegisteredGameScriptKeys()) {
    if (!getGameScriptMeta(key)) problems.push(`ゲームスクリプト ${key}: meta が未登録`)
    if (!gameIcons[key]) problems.push(`ゲームスクリプト ${key}: アイコンが未登録`)
    if (!gameLinksMap[key]) problems.push(`ゲームスクリプト ${key}: リンク情報が未登録`)
  }

  // コンソール画面: loader と meta が対になっているか
  for (const key of getRegisteredConsoleViewLoaderKeys()) {
    if (!consoleViewMap[key]) problems.push(`コンソール画面 ${key}: meta が未登録(タブに出ない)`)
  }
  for (const key of Object.keys(consoleViewMap)) {
    if (!getConsoleViewLoader(key)) problems.push(`コンソール画面 ${key}: loader が未登録`)
  }

  return problems
}
