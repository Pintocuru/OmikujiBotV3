// src/engine/VariablePlaceholder/ExpressionEngine.ts
import { Parser } from 'expr-eval-fork'

const MAX_VALUE = 999999999
const MIN_VALUE = -999999999

// 代入(=, +=, -=, *=, /=)の判定。比較演算子 == は代入として扱わない
const ASSIGNMENT_PATTERN = /[a-zA-Z_][a-zA-Z0-9_]*\s*[\+\-\*\/]?=(?!=)/
const ASSIGNMENT_HEAD_PATTERN = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*[\+\-\*\/]?=(?!=)/
// 複合代入 (+=, -=, *=, /=)。expr-eval は対応していないので、評価の前に通常の代入へ書き換える
const COMPOUND_ASSIGNMENT_PATTERN = /^([a-zA-Z_][a-zA-Z0-9_]*)\s*([\+\-\*\/])=(?!=)\s*([\s\S]+)$/

// 式の外にある不可視文字 (ゼロ幅スペース、ゼロ幅非接合子、ゼロ幅接合子、WORD JOINER、BOM)。コピー&貼り付けで混ざる
const INVISIBLE_CHAR_PATTERN = /[\u200B-\u200D\u2060\uFEFF]/
// 式の外にある、半角スペースとして扱う空白 (NBSP、全角スペース)
const ODD_SPACE_PATTERN = /[\u00A0\u3000]/

/**
 * 式の外にある不可視文字を取り除き、NBSP と全角スペースを半角スペースにする
 * ('...' と "..." の中の文字列は変更しない。絵文字のゼロ幅接合子などを壊さないため)
 */
export function normalizeExpressionText(code: string): string {
  let out = ''
  let quote = ''
  for (let i = 0; i < code.length; i++) {
    const ch = code[i]
    if (quote) {
      out += ch
      if (ch === '\\' && i + 1 < code.length)
        out += code[++i] // エスケープされた文字は、そのまま通す
      else if (ch === quote) quote = ''
    } else if (ch === "'" || ch === '"') {
      quote = ch
      out += ch
    } else if (INVISIBLE_CHAR_PATTERN.test(ch)) {
      // 取り除く
    } else {
      out += ODD_SPACE_PATTERN.test(ch) ? ' ' : ch
    }
  }
  return out
}

// 改行のあとで、前の式が続いているとみなす末尾の文字 (演算子・区切り・開き括弧)
const CONTINUATION_END_PATTERN = /[-+*/%^=<>!&|?:,.([]$/

// 行コメントの終わり (JavaScript の改行と同じ)
const LINE_BREAK_PATTERN = /[\n\r\u2028\u2029]/

/**
 * 式のコメント (行コメントの「//」と、ブロックコメントの「/*」から「*」「/」まで) を取り除く
 * '...' と "..." の中の文字列は変更しない ('https://example.com' の // や、'a/*b' を壊さないため)
 * 閉じていないブロックコメントは、そのまま残す (評価でエラーになり、書き間違いに気づける)
 */
export function stripExpressionComments(code: string): string {
  let out = ''
  let quote = ''
  for (let i = 0; i < code.length; i++) {
    const ch = code[i]
    if (quote) {
      out += ch
      if (ch === '\\' && i + 1 < code.length)
        out += code[++i] // エスケープされた文字は、そのまま通す
      else if (ch === quote) quote = ''
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      out += ch
      continue
    }
    if (ch === '/' && code[i + 1] === '/') {
      // 行末まで読み飛ばす (改行そのものは残す)
      while (i + 1 < code.length && !LINE_BREAK_PATTERN.test(code[i + 1])) i++
      continue
    }
    if (ch === '/' && code[i + 1] === '*') {
      const end = code.indexOf('*/', i + 2)
      if (end !== -1) {
        i = end + 1
        continue
      }
    }
    out += ch
  }
  return out
}

/**
 * 改行を取り除いて 1 行にする。次の行が「代入の書き出し」(name = / name += など) で始まるときは、
 * 書き忘れやすい ; を補う。それ以外の改行は、従来どおり連結するだけなので、複数行にまたがる式
 * (? : の改行、演算子で終わる行、演算子で始まる行、括弧の中) は、そのまま書ける。
 * 補うのは、文字列と括弧の外の改行で、前の行が ; や演算子で終わっていないときだけ。
 * コメントは、stripExpressionComments で取り除いたあとの文字列を渡すこと。
 */
export function joinExpressionLines(code: string): string {
  let out = ''
  let quote = ''
  let depth = 0
  for (let i = 0; i < code.length; i++) {
    const ch = code[i]
    if (quote) {
      if (ch === '\n') continue // 文字列の中の改行は取り除く (従来どおり)
      out += ch
      if (ch === '\\' && i + 1 < code.length) {
        const escaped = code[++i] // エスケープされた文字は、そのまま通す (改行だけは取り除く)
        if (escaped !== '\n') out += escaped
      } else if (ch === quote) quote = ''
      continue
    }
    if (ch === "'" || ch === '"') {
      quote = ch
      out += ch
      continue
    }
    if (ch === '(' || ch === '[') depth++
    else if ((ch === ')' || ch === ']') && depth > 0) depth--
    if (ch === '\n') {
      if (depth === 0 && needsStatementSeparator(out, code.slice(i + 1))) out += ';'
      continue
    }
    out += ch
  }
  return out
}

/** 改行の前後が、別々の文なら true (前の行が終わっていて、次の行が代入で始まる) */
function needsStatementSeparator(before: string, after: string): boolean {
  const previous = before.trimEnd().slice(-1)
  if (previous === '' || previous === ';' || CONTINUATION_END_PATTERN.test(previous)) return false
  return ASSIGNMENT_HEAD_PATTERN.test(after.trimStart())
}

/**
 * expr-eval-fork ベースの式評価エンジン
 */
export class ExpressionEngine extends Map<string, string | number> {
  private readonly parser: Parser

  constructor() {
    super()
    this.parser = new Parser({
      operators: {
        assignment: true,
        logical: true,
        comparison: true,
        in: false,
      },
    })

    // ホワイトリスト関数: rand
    this.parser.functions.rand = (min: number, max: number): number => {
      const lo = Math.min(min, max)
      const hi = Math.max(min, max)
      return Math.floor(Math.random() * (hi - lo + 1)) + lo
    }

    // str / num / bool
    this.parser.functions.str = (...args: any[]) => args.map((v) => String(v)).join('')

    this.parser.functions.num = (v: any) => {
      const n = Number(v)
      return isNaN(n) ? 0 : n
    }

    this.parser.functions.bool = (v: any) => {
      return Number(v) !== 0 ? 1 : 0
    }
  }

  /**
   * 式を評価してステートを更新し、結果を返す
   */
  evaluateExpression(expression: string): {
    output: string
    hasOutput: boolean
  } {
    const trimmed = normalizeExpressionText(expression).trim()

    // セミコロン区切りで複数式を処理
    const statements = trimmed
      .split(';')
      .map((s) => s.trim())
      .filter(Boolean)

    let lastResult: string | number | boolean = ''
    let hasAssignment = false

    for (const statement of statements) {
      const isAssignment = ASSIGNMENT_PATTERN.test(statement)
      if (isAssignment) hasAssignment = true

      const result = this.evaluateSingle(statement)
      lastResult = result
    }

    // 代入式はテキストに出力しない
    if (hasAssignment) {
      return { output: '', hasOutput: false }
    }

    return { output: String(lastResult), hasOutput: true }
  }

  /**
   * 単一の式を評価してステートを更新
   */
  private evaluateSingle(expression: string): string | number | boolean {
    const trimmed = this.expandCompoundAssignment(expression.trim())

    try {
      const context = this.buildContext()

      // 式中の未定義変数を事前に 0 で補完
      const expr = this.parser.parse(trimmed)
      for (const varName of expr.variables()) {
        if (!(varName in context)) {
          context[varName] = 0
        }
      }

      const result = expr.evaluate(context)

      // 代入式の場合、ステートを更新
      const assignMatch = trimmed.match(ASSIGNMENT_HEAD_PATTERN)
      if (assignMatch) {
        const varName = assignMatch[1]
        if (varName in context) {
          const newValue = context[varName]
          const clamped = this.clampIfNumber(newValue)
          this.set(varName, clamped)
        }
      }

      return result
    } catch (error) {
      throw new Error(`式の評価に失敗しました: "${trimmed}" - ${error}`)
    }
  }

  /**
   * 条件式を評価して真偽を返す(変数は更新しない。代入式を書いても、保存されない)
   * - 空の式は true。未定義の変数は 0 として扱う(evaluateExpression と同じ)
   * - 書き間違い(構文エラー)は例外を投げる
   */
  evaluateCondition(expression: string): boolean {
    const text = normalizeExpressionText(joinExpressionLines(stripExpressionComments(expression))).trim()
    if (!text) return true

    const context = this.buildContext()
    const expr = this.parser.parse(text)
    for (const varName of expr.variables()) {
      if (!(varName in context)) context[varName] = 0
    }

    const result = expr.evaluate(context)
    return typeof result === 'string' ? result !== '' : Boolean(result)
  }

  /**
   * 条件式の構文だけを確認する(評価はしない)。問題がなければ null、あればエラーメッセージを返す
   */
  checkSyntax(expression: string): string | null {
    const text = normalizeExpressionText(joinExpressionLines(stripExpressionComments(expression))).trim()
    if (!text) return null
    try {
      this.parser.parse(text)
      return null
    } catch (error) {
      return error instanceof Error ? error.message : String(error)
    }
  }

  /**
   * 複合代入を通常の代入に書き換える: `x += a * 2` → `x = x + (a * 2)`
   * (右辺を括弧で囲むので、`x -= 1 + 1` も `x = x - (1 + 1)` として計算される)
   */
  private expandCompoundAssignment(statement: string): string {
    const match = statement.match(COMPOUND_ASSIGNMENT_PATTERN)
    if (!match) return statement

    const [, name, operator, right] = match
    return `${name} = ${name} ${operator} (${right.trim()})`
  }

  /**
   * 数値なら範囲クランプ・丸めを適用、文字列はそのまま返す
   */
  private clampIfNumber(value: string | number | boolean): string | number {
    if (typeof value === 'boolean') return value ? 1 : 0
    if (typeof value !== 'number') return value
    const rounded = Math.round(value * 100) / 100
    return Math.max(MIN_VALUE, Math.min(MAX_VALUE, rounded))
  }

  /**
   * 全変数を expr-eval-fork のコンテキストとして構築
   */
  private buildContext(): Record<string, string | number> {
    const context: Record<string, string | number> = {}
    for (const [key, value] of this) {
      if (typeof value === 'number') {
        context[key] = value
      } else {
        const num = parseFloat(value)
        context[key] = isNaN(num) ? value : num
      }
    }
    return context
  }
}

// 構文チェック専用の共有インスタンス(エディターの入力中に何度も呼ばれるので、Parser を使い回す)
let syntaxChecker: ExpressionEngine | undefined

/**
 * 条件式の構文を確認する。問題がなければ null、あればエラーメッセージを返す
 */
export function checkConditionSyntax(expression: string): string | null {
  syntaxChecker ??= new ExpressionEngine()
  return syntaxChecker.checkSyntax(expression)
}
