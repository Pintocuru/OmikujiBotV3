// src/editor/assets/placeholders/composables/usePlaceholderTextMode.ts
import { computed, type Ref, ref } from 'vue'
import { WeightValueSchema, type WeightValueType, type WeightValuesArrayType } from '@/types/OmikujiData'
import { checkConditionSyntax } from '@/engine/VariablePlaceholder/ExpressionEngine'

type ParsedLine = { weight: number; content: string; condition?: string; hasError: boolean }

// 行末の「 | 条件式」(最後の「 |」から後ろが条件。内容に半角カンマを含められるよう、カンマは区切りに使わない)
const CONDITION_PATTERN = /^([\s\S]*)\s\|(?:\s([\s\S]*))?$/
// 内容そのものに「 |」を含むとき、条件の区切りと取り違えないための印(行末に「 |」を足す)
const CONDITION_LIKE_PATTERN = /\s\|(\s|$)/

const splitCondition = (line: string): { main: string; condition: string } => {
  const match = line.match(CONDITION_PATTERN)
  return match ? { main: match[1].trim(), condition: (match[2] ?? '').trim() } : { main: line, condition: '' }
}

export function usePlaceholderTextMode(initialValues: Ref<WeightValuesArrayType>) {
  const textContent = ref('')

  // 初期値をテキストに変換
  const initializeText = () => {
    textContent.value = initialValues.value
      .map((value) => {
        const weight = typeof value === 'string' ? 1 : value.weight
        const content = typeof value === 'string' ? value : value.content
        const condition = typeof value === 'string' ? '' : (value.condition?.trim() ?? '')

        const head = weight === 1 ? content : `${weight},${content}`
        if (condition) return `${head} | ${condition}`
        return CONDITION_LIKE_PATTERN.test(head) ? `${head} |` : head
      })
      .join('\n')
  }

  // 行数計算
  const lineCount = computed(() => textContent.value.split('\n').length)

  // 行をパースしてバリデーション
  const parseAndValidateLine = (line: string): ParsedLine | null => {
    const trimmed = line.trim()
    if (!trimmed) return null

    // 行末の「 | 条件式」を切り分ける
    const { main, condition } = splitCondition(trimmed)

    // 最初のカンマだけを分割対象にする
    const firstCommaIndex = main.indexOf(',')
    let candidate: WeightValueType

    if (firstCommaIndex > -1) {
      const weightStr = main.slice(0, firstCommaIndex).trim()
      const contentStr = main.slice(firstCommaIndex + 1).trim()
      const weight = Number.parseInt(weightStr, 10)

      if (!Number.isNaN(weight)) {
        candidate = { weight, content: contentStr }
      } else {
        candidate = { weight: 1, content: main }
      }
    } else {
      candidate = { weight: 1, content: main }
    }
    if (condition) candidate.condition = condition

    const result = WeightValueSchema.safeParse(candidate)
    // 条件式の書き間違い(構文エラー)も、エラーとして保存を止める
    const conditionError = condition ? checkConditionSyntax(condition) !== null : false

    return {
      ...candidate,
      hasError: !result.success || conditionError,
    }
  }

  // プレビューアイテム
  const previewItems = computed(() =>
    textContent.value
      .split('\n')
      .map(parseAndValidateLine)
      .filter((item): item is ParsedLine => item !== null)
  )

  // バリデーション状態
  const hasErrors = computed(() => previewItems.value.some((item) => item.hasError))
  const validItemsCount = computed(() => previewItems.value.filter((item) => !item.hasError).length)
  const errorCount = computed(() => previewItems.value.filter((item) => item.hasError).length)

  // テキストから値に変換
  const convertTextToValues = (): WeightValuesArrayType => {
    return previewItems.value
      .filter((item) => !item.hasError)
      .map(({ weight, content, condition }) => {
        if (condition) return { weight, content, condition }
        // 重みが1の場合は文字列として返す（スキーマの変換ロジックに合わせる）
        return weight === 1 ? content : { weight, content }
      })
  }

  return {
    textContent,
    lineCount,
    hasErrors,
    validItemsCount,
    errorCount,
    initializeText,
    convertTextToValues,
  }
}
