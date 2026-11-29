// src/engine/VariablePlaceholder/VariableProcessor.ts
import { PlaceholderVariableType } from '../types/VariablePlaceholder'
import { joinExpressionLines, stripExpressionComments } from './ExpressionEngine'

/**
 * 評価ブロック処理エンジン
 *
 * variable ステップの本文(式)を評価して、変数を更新する。本文に { } などの囲みは要らない。
 *   name = 'value'                文字列代入
 *   score = 100                   数値代入
 *   score = score + 10            四則演算
 *   result = score >= 10 ? 1 : 0  三項演算子
 *   a = 1; b = 2                  複数式(セミコロン区切り)
 *   a = 1                         改行でも区切れる (次の行が代入で始まるとき、; を補う)
 *   b = 2
 *
 * 変数の値を本文に出すのはメッセージ側の [[name]] で、DisplayVariableResolver が担当する。
 */
export class VariablePlaceholderProcessor {
  constructor(private readonly context: PlaceholderVariableType) {}

  /**
   * 式を評価して変数を更新する。評価に失敗したら例外を投げる(呼び出し側で通知する)
   */
  run(code: string): void {
    const expression = this.preprocess(code)
    if (!expression) return

    this.context.getEvaluator().evaluateExpression(expression)
  }

  /**
   * コード内のコメントを除去し、評価可能な 1 行の文字列に整形
   * (改行は連結する。次の行が代入で始まるときは ; を補うので、複数の式は改行でも区切れる)
   * 文字列リテラルの中は、コメントとして扱わない ('https://example.com' など)
   */
  private preprocess(code: string): string {
    // ブロックコメント (/* ... */) と行コメント (// ...) を削除し、改行を除去して 1 行に連結する
    return joinExpressionLines(stripExpressionComments(code))
      .trim() // 前後の余計な空白を削除
  }
}
