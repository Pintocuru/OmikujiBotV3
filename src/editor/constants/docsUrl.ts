// src/editor/constants/docsUrl.ts

// ヘルプ md の公開先（OmikujiBotV3-Docs の main）
const DOCS_BLOB_BASE = 'https://github.com/Pintocuru/OmikujiBotV3-Docs/blob/main'

const docsUrl = (path: string): string => `${DOCS_BLOB_BASE}/${path}`

/** 判定式(コメントの発動条件) */
export const TRIGGER_EXPRESSION_HELP_URL = docsUrl('core/ConfigEditor/sub/TriggerExpression.md')

/** タイマーの動作条件(判定式) */
export const TIMER_CONDITION_HELP_URL = docsUrl('core/ConfigEditor/sub/TimerCondition.md')

// 以下の #アンカー は Docs 側の見出しに依存。見出しを変えたらここも直す

/** 発動条件: チャットワード（正規表現・正規化） */
export const TRIGGER_CHECKER_CHAT_WORD_HELP_URL = docsUrl(
  'core/ConfigEditor/sub/TriggerChecker.md#1-適用するチャットワード'
)

/** 発動条件: 初見判定ちゃん */
export const TRIGGER_CHECKER_SYOKEN_HELP_URL = docsUrl('core/ConfigEditor/sub/TriggerChecker.md#初見判定ちゃん')

/** 発動条件: チャット数 */
export const TRIGGER_CHECKER_COUNT_HELP_URL = docsUrl('core/ConfigEditor/sub/TriggerChecker.md#チャット数')

/** 発動条件: ギフト（種類と金額の段階） */
export const TRIGGER_CHECKER_GIFT_HELP_URL = docsUrl('core/ConfigEditor/sub/TriggerChecker.md#3-ギフト')

/** 評価ブロック */
export const VARIABLE_PLACEHOLDER_HELP_URL = docsUrl('core/ConfigEditor/sub/VariablePlaceholder.md')

/** 評価ブロック チートシート */
export const VARIABLE_PLACEHOLDER_CheatSheet_URL = docsUrl('core/ConfigEditor/sub/VariablePlaceholderCheatSheet.md')

/** メッセージ本文のプレースホルダー */
export const CONTENT_PLACEHOLDER_HELP_URL = docsUrl('core/ConfigEditor/sub/ContentPlaceholder.md')

/** JSON直接編集(隠しモード)の説明ページ */
export const JSON_EDIT_HELP_URL = docsUrl('core/ConfigEditor/sub/JsonEdit.md')
