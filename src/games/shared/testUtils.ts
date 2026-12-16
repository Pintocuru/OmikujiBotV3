// src/games/shared/testUtils.ts
// src/games/shared/testUtils.ts (テスト専用。本番コードからは import しない)
import { ExpressionEngine } from '@/engine/VariablePlaceholder/ExpressionEngine'
import { VariablePlaceholderProcessor } from '@/engine/VariablePlaceholder/VariableProcessor'

/**
 * ゲームの variable ステップを実際の評価ブロックで評価して、変数の値を返す (各ゲームのテストから使う)
 */
export const evaluateGameVariables = (steps: { kind: string; message?: string }[]): Record<string, string | number> => {
  const engine = new ExpressionEngine()
  const processor = new VariablePlaceholderProcessor({ getEvaluator: () => engine } as never)
  for (const step of steps) if (step.kind === 'variable' && step.message) processor.run(step.message)
  return Object.fromEntries(engine)
}
