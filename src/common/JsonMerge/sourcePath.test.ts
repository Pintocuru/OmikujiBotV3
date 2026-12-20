// src/common/JsonMerge/sourcePath.test.ts
import { describe, expect, it } from 'vitest'
import { compareSourcePath, isSafeSourcePath, sourceBasename } from './sourcePath'

describe('isSafeSourcePath', () => {
  it.each(['a.json', 'sub/a.json', 'sub\\a.json'])('相対パス %s は許可する', (p) =>
    expect(isSafeSourcePath(p)).toBe(true)
  )
  it.each([
    '../a.json',
    'sub/../a.json',
    'sub\\..\\a.json',
    '/etc/a.json',
    '\\\\host\\a.json',
    'C:\\a.json',
    'a\0.json',
  ])('%j は拒否する', (p) => expect(isSafeSourcePath(p)).toBe(false))
})

describe('sourceBasename', () => {
  it("'/' と '\\' のどちらの区切りでも、ファイル名だけを返す", () => {
    expect(sourceBasename('a/b/c.json')).toBe('c.json')
    expect(sourceBasename('a\\b\\c.json')).toBe('c.json')
    expect(sourceBasename('c.json')).toBe('c.json')
  })
})

describe('compareSourcePath', () => {
  it('フォルダごとに名前順で、深さ優先の順になる', () => {
    const sorted = ['z/a.json', 'a.json', 'b/a.json', 'a/x/a.json', 'a/a.json'].sort(compareSourcePath)
    // 同じ階層では、フォルダ 'a' はファイル 'a.json' より名前が前なので先に来る
    expect(sorted).toEqual(['a/a.json', 'a/x/a.json', 'a.json', 'b/a.json', 'z/a.json'])
  })
})
