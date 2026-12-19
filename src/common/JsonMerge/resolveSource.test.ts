// src/common/JsonMerge/resolveSource.test.ts
import { describe, expect, it } from 'vitest'
import { findInScope, resolveSource } from './resolveSource'

describe('findInScope', () => {
  it('パスそのままで見つかれば、それを返す', () => {
    expect(findInScope('sub/a.json', ['a.json', 'sub/a.json'])).toBe('sub/a.json')
  })

  it('ファイル名だけの指定は、サブフォルダの中からも探す', () => {
    expect(findInScope('a.json', ['x/a.json'])).toBe('x/a.json')
  })

  it('同名が複数あるときは、ファイル名の順に関わらず、ビルドと同じ順 (名前順の深さ優先) で最初のものを選ぶ', () => {
    expect(findInScope('a.json', ['z/a.json', 'b/a.json', 'c/d/a.json'])).toBe('b/a.json')
  })

  it("'\\' 区切りの指定も、ビルドと同じく '/' のパスとして見つける", () => {
    expect(findInScope('sub\\a.json', ['sub/a.json'])).toBe('sub/a.json')
  })

  it('置き場の外を指す指定・空の指定は見つけない', () => {
    expect(findInScope('../a.json', ['a.json'])).toBeNull()
    expect(findInScope('', ['a.json'])).toBeNull()
  })
})

describe('resolveSource', () => {
  it('Product の置き場を先に探し、無ければ本家の置き場を探す', () => {
    const files = { product: ['p.json'], data: ['p.json', 'd.json'] } as never
    expect(resolveSource('p.json', ['product', 'data'], files)).toEqual({ scope: 'product', name: 'p.json' })
    expect(resolveSource('d.json', ['product', 'data'], files)).toEqual({ scope: 'data', name: 'd.json' })
    expect(resolveSource('none.json', ['product', 'data'], files)).toBeNull()
  })
})
