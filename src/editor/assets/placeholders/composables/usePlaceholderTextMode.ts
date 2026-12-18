// src/editor/assets/placeholders/composables/usePlaceholderTextMode.ts
import { computed, type Ref, ref } from 'vue'
import { WeightValueSchema, type WeightValueType, type WeightValuesArrayType } from '@/types/OmikujiData'
import { checkConditionSyntax } from '@/engine/VariablePlaceholder/ExpressionEngine'

type ParsedLine = { lineNumber: number; weight: number; content: string; condition?: string; hasError: boolean }

// 行末の「 | 条件式」(最後の「 |」から後ろが条件。内容に半角カンマを含められるよう、カンマは区切りに使わない)
const CONDITION_PATTERN = /^([\s\S]*)\s\|(?:\s([\s\S]*))?$/
// 内容そのものに「 |」を含むとき、条件の区切りと取り違えないための印(行末に「 |」を足す)
const CONDITION_LIKE_PATTERN = /\s\|(\s|$)/
// 行頭の「重み,」(重みは半角数字の整数のみ。「2.5,」や「3a,」は重みではなく内容の一部)
const WEIGHT_PREFIX_PATTERN = /^(\d+)\s*,([\s\S]*)$/

const splitCondition = (line: string): { main: string; condition: string } => {
  const match = line.match(CONDITION_PATTERN)
  return match ? { main: match[1].trim(), condition: (match[2] ?? '').trim() } : { main: line, condition: '' }
}

// 値 → 1行のテキスト(重みが1なら重みを省略)
const formatLine = (value: string | WeightValueType): string => {
  const weight = typeof value === 'string' ? 1 : value.weight
  const content = typeof value === 'string' ? value : value.content
  const condition = typeof value === 'string' ? '' : (value.condition?.trim() ?? '')

  // 内容が「数字,」で始まると、重みと取り違えられるので、重み1でも明示する
  const head = weight === 1 && !WEIGHT_PREFIX_PATTERN.test(content) ? content : `${weight},${content}`
  if (condition) return `${head} | ${condition}`
  return CONDITION_LIKE_PATTERN.test(head) ? `${head} |` : head
}

// 1行 → 値(空行は null)
const parseLine = (line: string, lineNumber: number): ParsedLine | null => {
  const trimmed = line.trim()
  if (!trimmed) return null

  const { main, condition } = splitCondition(trimmed)
  const weightMatch = main.match(WEIGHT_PREFIX_PATTERN)
  const candidate: WeightValueType = weightMatch
    ? { weight: Number(weightMatch[1]), content: weightMatch[2].trim() }
    : { weight: 1, content: main }
  if (condition) candidate.condition = condition

  // スキーマ違反と、条件式の構文エラーは、どちらもエラー行として保存を止める
  const isValid = WeightValueSchema.safeParse(candidate).success
  const hasConditionError = condition ? checkConditionSyntax(condition) !== null : false

  return { lineNumber, ...candidate, hasError: !isValid || hasConditionError }
}

export function usePlaceholderTextMode(initialValues: Ref<WeightValuesArrayType>) {
  const textContent = ref('')

  // 初期値をテキストに変換
  const initializeText = () => {
    textContent.value = initialValues.value.map(formatLine).join('\n')
  }

  // 空行を除いた、各行のパース結果
  const parsedLines = computed(() =>
    textContent.value
      .split('\n')
      .map((line, index) => parseLine(line, index + 1))
      .filter((item): item is ParsedLine => item !== null)
  )

  // 入力されている項目の行数(空行は数えない)
  const lineCount = computed(() => parsedLines.value.length)

  // エラー行の行番号(空行も数えた、テキスト上の行番号)
  const errorLineNumbers = computed(() =>
    parsedLines.value.filter((item) => item.hasError).map((item) => item.lineNumber)
  )
  const errorCount = computed(() => errorLineNumbers.value.length)
  const hasErrors = computed(() => errorCount.value > 0)
  const validItemsCount = computed(() => lineCount.value - errorCount.value)
  const canSave = computed(() => !hasErrors.value && validItemsCount.value > 0)

  // テキストから値に変換
  const convertTextToValues = (): WeightValuesArrayType =>
    parsedLines.value
      .filter((item) => !item.hasError)
      .map(({ weight, content, condition }) => {
        if (condition) return { weight, content, condition }
        // 重みが1の場合は文字列として返す（スキーマの変換ロジックに合わせる）
        return weight === 1 ? content : { weight, content }
      })

  return {
    textContent,
    lineCount,
    hasErrors,
    errorCount,
    errorLineNumbers,
    canSave,
    initializeText,
    convertTextToValues,
  }
}
