// src/generator/stores/Survey/SurveyStateManager.ts
import { shallowReactive } from 'vue'
import type { SurveyValues } from '@/generator/scripts/EventProcess/SurveyEvaluator'

/**
 * 最新のアンケートの値を持つ (プレースホルダー用)
 * 終了後も値を残し、次に届いた値で上書きする
 */
export class SurveyStateManager {
  private readonly values = shallowReactive<SurveyValues>({ surveyTitle: '', surveyTotal: 0, surveyResult: '' })

  getValues(): SurveyValues {
    return { ...this.values }
  }

  update(values: SurveyValues): void {
    Object.assign(this.values, values)
  }
}
