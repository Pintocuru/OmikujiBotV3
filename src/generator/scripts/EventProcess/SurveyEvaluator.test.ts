// src/generator/scripts/EventProcess/SurveyEvaluator.test.ts
import { describe, expect, it } from 'vitest'
import { SurveyEventSchema } from '@/types/OmikujiData'
import { filterSurveyEvents, parseSurveyValues } from './SurveyEvaluator'

const empty = { surveyTitle: '', surveyTotal: 0, surveyResult: '' }

describe('parseSurveyValues', () => {
  it('YouTube の終了データを読む', () => {
    expect(parseSurveyValues('youtube', { title: '好きな色', total: 10, result: ['赤', '青'] })).toEqual({
      surveyTitle: '好きな色',
      surveyTotal: 10,
      surveyResult: '赤、青',
    })
  })

  it('結果が無ければ空にする', () => {
    expect(parseSurveyValues('youtube', { title: 'Q', total: 1 }).surveyResult).toBe('')
  })

  it('ニコニコと不正なデータは空にする', () => {
    expect(parseSurveyValues('niconico', { title: 'Q', total: 1 })).toEqual(empty)
    expect(parseSurveyValues('youtube', null)).toEqual(empty)
  })
})

describe('filterSurveyEvents', () => {
  it('有効で、タイミングが一致するものだけ返す', () => {
    const events = [
      SurveyEventSchema.parse({ key: 'a', trigger: { timing: 'start' } }),
      SurveyEventSchema.parse({ key: 'b', trigger: { timing: 'finish' } }),
      SurveyEventSchema.parse({ key: 'c', isEnabled: false, trigger: { timing: 'start' } }),
    ]
    expect(filterSurveyEvents(events, 'start').map((event) => event.key)).toEqual(['a'])
  })
})
