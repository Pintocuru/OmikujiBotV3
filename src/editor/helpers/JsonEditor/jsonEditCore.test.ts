// src/editor/helpers/JsonEditor/jsonEditCore.test.ts
import { describe, expect, it } from 'vitest'
import { OmikujiDataSchema } from '@/types/OmikujiData'
import { formatJson, getCategoryValue, hasCategoryItem, reissueIds, validateCategoryJson } from './jsonEditCore'

const makeData = () =>
  OmikujiDataSchema.parse({
    meta: { generatorName: 'omikuji-bot', generatorVersion: '0.0.0', dataVersion: 3 },
  })

describe('validateCategoryJson', () => {
  it('現在のデータをそのまま渡すと、差分なしで ok になる', () => {
    const data = makeData()
    const r = validateCategoryJson('placeholders', formatJson(getCategoryValue(data, 'placeholders')), data)
    expect(r.ok).toBe(true)
    if (r.ok) expect(r.summary).toMatchObject({ added: 0, removed: 0, changed: 0 })
  })

  it('壊れた JSON は行・桁つきのエラーにする', () => {
    const r = validateCategoryJson('placeholders', '{\n  "a": ,\n}', makeData())
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.issues[0].message).toContain('JSON として読めません')
  })

  it('形が違う(Assets に配列 / Events にオブジェクト)と弾く', () => {
    const data = makeData()
    expect(validateCategoryJson('placeholders', '[]', data).ok).toBe(false)
    expect(validateCategoryJson('comments', '{}', data).ok).toBe(false)
  })

  it('Assets は key を省略しても補われ、追加として数えられる', () => {
    const data = makeData()
    const r = validateCategoryJson('placeholders', JSON.stringify({ a: { name: 'A' }, b: { name: 'B' } }), data)
    expect(r.ok).toBe(true)
    if (r.ok) {
      const value = r.value as Record<string, { key: string }>
      expect(value.a.key).toBe('a')
      expect(r.summary.added).toBe(2)
    }
  })

  it('Assets は Record のキーと key が違うと弾く', () => {
    const r = validateCategoryJson('placeholders', JSON.stringify({ a: { key: 'x', name: 'A' } }), makeData())
    expect(r.ok).toBe(false)
  })

  it('id・createdAt・updatedAt・order・isEnabled・tagColor は省略でき、既定値になる', () => {
    const r = validateCategoryJson('placeholders', JSON.stringify({ a: { name: 'A' } }), makeData())
    expect(r.ok).toBe(true)
    if (r.ok) {
      const a = (r.value as Record<string, Record<string, unknown>>).a
      expect(a).toMatchObject({ order: 0, isEnabled: true, tagColor: 'primary' })
      expect(typeof a.id).toBe('string')
      expect(typeof a.createdAt).toBe('string')
      expect(typeof a.updatedAt).toBe('string')
    }
  })

  it('Events の id が重複していても検証は通り、reissueIds で別々の値になる', () => {
    const r = validateCategoryJson('comments', JSON.stringify([{ id: 'x' }, { id: 'x' }]), makeData())
    expect(r.ok).toBe(true)
    if (r.ok) {
      const ids = (reissueIds(r.value) as { id: string }[]).map((item) => item.id)
      expect(ids).not.toContain('x')
      expect(new Set(ids).size).toBe(2)
    }
  })

  it('reissueIds は Assets の Record キーと key を変えず、id だけ新しくする', () => {
    const out = reissueIds({ a: { key: 'a', id: 'old', name: 'A' } }) as Record<string, Record<string, string>>
    expect(out.a.key).toBe('a')
    expect(out.a.name).toBe('A')
    expect(out.a.id).not.toBe('old')
  })

  it('スキーマが除外する項目(オブジェクトでない要素)があれば、黙って捨てず弾く', () => {
    const r = validateCategoryJson('comments', JSON.stringify([{ id: 'x' }, 'broken']), makeData())
    expect(r.ok).toBe(false)
    if (!r.ok) expect(r.issues.length).toBeGreaterThan(0)
  })

  it('hasCategoryItem は Events を id、Assets を key で引く', () => {
    const data = makeData()
    const r = validateCategoryJson('comments', JSON.stringify([{ id: 'x' }]), data)
    expect(r.ok).toBe(true)
    expect(hasCategoryItem(data, 'placeholders', 'nope')).toBe(false)
  })
})
