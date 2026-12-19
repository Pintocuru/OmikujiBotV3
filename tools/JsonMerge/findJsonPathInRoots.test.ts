// tools/JsonMerge/findJsonPathInRoots.test.ts
import fs from 'fs'
import os from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { findJsonPathInRoots } from '../viteBuild/projectFactory/findJsonPath'

describe('findJsonPathInRoots', () => {
  let tmp: string
  let productRoot: string
  let publicRoot: string

  const put = (root: string, rel: string) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true })
    fs.writeFileSync(path.join(root, rel), '{}')
  }

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'json-merge-'))
    productRoot = path.join(tmp, 'product')
    publicRoot = path.join(tmp, 'public')
    fs.mkdirSync(productRoot)
    fs.mkdirSync(publicRoot)
  })
  afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }))

  it('Product にあれば Product、なければ本家を返す (HondaJanken / GouseiSuika のケース)', () => {
    put(productRoot, 'HondaJanken.json')
    put(publicRoot, 'GouseiSuika.json')
    put(publicRoot, 'HondaJanken.json')

    const roots = [productRoot, publicRoot]
    expect(findJsonPathInRoots(roots, 'HondaJanken.json')).toEqual({
      root: productRoot,
      relativePath: 'HondaJanken.json',
    })
    expect(findJsonPathInRoots(roots, 'GouseiSuika.json')).toEqual({
      root: publicRoot,
      relativePath: 'GouseiSuika.json',
    })
  })

  it('フォルダの下のファイルも、ファイル名で探せる', () => {
    put(publicRoot, 'sub/Omikuji.json')
    expect(findJsonPathInRoots([productRoot, publicRoot], 'Omikuji.json')).toEqual({
      root: publicRoot,
      relativePath: 'sub/Omikuji.json',
    })
  })

  it('置き場が存在しなくても本家を探し、どこにもなければ失敗する', () => {
    put(publicRoot, 'A.json')
    const missingRoot = path.join(tmp, 'no-such-dir')
    expect(findJsonPathInRoots([missingRoot, publicRoot], 'A.json').root).toBe(publicRoot)
    expect(() => findJsonPathInRoots([missingRoot, publicRoot], 'B.json')).toThrow(
      'JSON not found for template: B.json'
    )
  })

  it('同名の JSON が複数あるときは、どれかを選ばず失敗する', () => {
    put(publicRoot, 'a/Dup.json')
    put(publicRoot, 'b/Dup.json')
    expect(() => findJsonPathInRoots([productRoot, publicRoot], 'Dup.json')).toThrow('同名の JSON が複数あります')
    // フォルダつきで指定すれば選べる
    expect(findJsonPathInRoots([productRoot, publicRoot], 'a/Dup.json').relativePath).toBe('a/Dup.json')
  })

  it('本家だけの探索では Product のファイルは見つからない', () => {
    put(productRoot, 'OnlyProduct.json')
    expect(() => findJsonPathInRoots([publicRoot], 'OnlyProduct.json')).toThrow('JSON not found')
  })
})
