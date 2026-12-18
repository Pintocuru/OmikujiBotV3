// src/editor/assets/placeholders/composables/usePlaceholderTextMode.test.ts
import { describe, expect, it } from 'vitest'
import { ref } from 'vue'
import { usePlaceholderTextMode } from './usePlaceholderTextMode'
import type { WeightValuesArrayType } from '@/types/OmikujiData'

const setup = (initial: WeightValuesArrayType = []) => usePlaceholderTextMode(ref(initial))

describe('テキストモード: 行末の「 | 条件式」', () => {
  it('条件付きの行を値に変換する(重みは省略可)', () => {
    const m = setup()
    m.textContent.value = '願事 | index == 1\n3,待人 | index == 2\n通常\n2,重み付き'
    expect(m.hasErrors.value).toBe(false)
    expect(m.convertTextToValues()).toEqual([
      { weight: 1, content: '願事', condition: 'index == 1' },
      { weight: 3, content: '待人', condition: 'index == 2' },
      '通常',
      { weight: 2, content: '重み付き' },
    ])
  })

  it('内容に半角カンマがあっても、条件と取り違えない', () => {
    const m = setup()
    m.textContent.value = "<<'a','b'>> | index == 1"
    expect(m.convertTextToValues()).toEqual([{ weight: 1, content: "<<'a','b'>>", condition: 'index == 1' }])
  })

  it('条件の構文エラーは、エラー行になる(保存を止める)', () => {
    const m = setup()
    m.textContent.value = '願事 | index === 1\n待人 | index == 2'
    expect(m.hasErrors.value).toBe(true)
    expect(m.errorCount.value).toBe(1)
  })

  it('値からテキストに戻し、もう一度値にしても同じになる', () => {
    const initial: WeightValuesArrayType = [
      { weight: 1, content: '願事', condition: 'index == 1' },
      { weight: 3, content: '待人', condition: 'index == 2 and x > 1' },
      '通常',
      { weight: 2, content: '重み付き' },
      'A | B',
    ]
    const m = setup(initial)
    m.initializeText()
    m.textContent.value = m.textContent.value // 変換後のテキストをそのまま読み直す
    expect(m.hasErrors.value).toBe(false)
    expect(m.convertTextToValues()).toEqual(initial)
  })

  it('内容が「数字,」で始まる値も、往復で壊れない', () => {
    const initial: WeightValuesArrayType = ['1,2', { weight: 3, content: '3,foo' }, '通常']
    const m = setup(initial)
    m.initializeText()
    expect(m.textContent.value).toBe('1,1,2\n3,3,foo\n通常')
    expect(m.convertTextToValues()).toEqual(initial)
  })

  it('重みは半角数字の整数だけ。「2.5,」や「3a,」は内容の一部になる', () => {
    const m = setup()
    m.textContent.value = '2.5,foo\n3a,bar\n4,baz'
    expect(m.hasErrors.value).toBe(false)
    expect(m.convertTextToValues()).toEqual(['2.5,foo', '3a,bar', { weight: 4, content: 'baz' }])
  })

  it('エラー行は、空行も数えたテキスト上の行番号で返す', () => {
    const m = setup()
    m.textContent.value = '願事\n\n待人 | index === 1\n通常'
    expect(m.errorLineNumbers.value).toEqual([3])
    expect(m.lineCount.value).toBe(3)
    expect(m.canSave.value).toBe(false)
  })
})
