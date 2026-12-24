// src/generator/scripts/EventProcess/SurveyEvaluator.ts
import type { SurveyEventType, SurveyTimingType } from '@/types/OmikujiData'

export type SurveyPlatform = 'youtube' | 'niconico'

export type SurveyValues = {
  surveyTitle: string
  surveyTotal: number
  surveyResult: string
}

/**
 * 届いたデータから、プレースホルダーの値を作る
 * - ニコニコ生放送は、データの型が SDK に無いため読まない (すべて空にする)
 * - 結果の連結記号(読点)は、実データ未確認のための仮決め
 */
export function parseSurveyValues(platform: SurveyPlatform, data: unknown): SurveyValues {
  const record = platform === 'youtube' && data && typeof data === 'object' ? (data as Record<string, unknown>) : {}
  const { title, total, result } = record

  return {
    surveyTitle: typeof title === 'string' ? title : '',
    surveyTotal: typeof total === 'number' && Number.isFinite(total) ? total : 0,
    surveyResult: Array.isArray(result) ? result.filter((item) => typeof item === 'string').join('、') : '',
  }
}

/** タイミングが一致する、有効なイベントを返す */
export function filterSurveyEvents(events: readonly SurveyEventType[], timing: SurveyTimingType): SurveyEventType[] {
  return events.filter((event) => event.isEnabled && event.trigger.timing === timing)
}
