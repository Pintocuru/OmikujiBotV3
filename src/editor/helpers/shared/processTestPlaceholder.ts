// src/editor/helpers/shared/processTestPlaceholder.ts
import { PlaceholderType } from '@/types/OmikujiData'
import { DisplayVariableResolver } from '@/engine/DisplayVariable/DisplayVariableResolver'
import { PlaceholderVariable } from '@/engine/types/VariablePlaceholder'
import { ContentPlaceholder } from '@/engine/ContentPlaceholder/processor'
import { PlaceholderContext } from '@/engine/ContentPlaceholder/context'
import { getDefaultPlaceholdersShortLabels } from '@/editor/helpers/shared/getDefaultPlaceholdersShortLabels'
import i18n from '@/i18n/editorI18n'

/**
 * テスト用：メッセージのプレースホルダーを処理して bubble を返す
 * (本番と同じ順: <<placeholder>> → [[変数]]。変数は空なので、[[ ]] は解決されずに残る)
 */
export const processTestPlaceholder = (
  message: string,
  placeholders: Record<string, PlaceholderType>
): { text: string; hasError: boolean } => {
  try {
    // プレースホルダー (評価ブロックの変数が無いので、値の condition は無視してすべての値から抽選する)
    const contentPlaceholder = new ContentPlaceholder(placeholders, { ignoreConditions: true })
    const context = new PlaceholderContext()
    context.updateValues(getDefaultPlaceholdersShortLabels((key) => i18n.global.t(key)))
    contentPlaceholder.updateResolvedValues(Object.fromEntries(context))
    const withPlaceholders = contentPlaceholder.processText(message)

    // 参照 [[変数]]
    const displayVariable = new DisplayVariableResolver(new PlaceholderVariable())
    const text = displayVariable.resolve(withPlaceholders)

    // 解決できなかった [[ ]] が残っていればエラー
    const hasError = /\[\[[\s\S]*?\]\]/.test(text)

    return { text, hasError }
  } catch {
    return {
      text: message,
      hasError: true,
    }
  }
}
