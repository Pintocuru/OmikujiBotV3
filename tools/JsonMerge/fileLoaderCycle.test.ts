// tools/JsonMerge/fileLoaderCycle.test.ts
// ビルド用の読み込み (createFsSourceLoader) で、実ファイルの循環参照を検出できること
import fs from 'fs'
import os from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { OmikujiDataSchema } from '@/types/OmikujiData'
import { processMerge } from '@/common/JsonMerge/pipeline'
import { createFsSourceLoader } from './fileLoader'

let root: string
beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'jsonmerge-cycle-'))
  fs.mkdirSync(path.join(root, 'sub'))
})
afterEach(() => fs.rmSync(root, { recursive: true, force: true }))

const dataWith = (refs: string[]) =>
  OmikujiDataSchema.parse({ meta: {}, jsonMerge: refs.map((sourceFile) => ({ sourceFile })) })
const write = (name: string, refs: string[] = []) =>
  fs.writeFileSync(path.join(root, name), JSON.stringify(dataWith(refs)))

describe('createFsSourceLoader: 循環参照', () => {
  it('A → B → C → B の循環を、参照の経路つきのエラーにする', async () => {
    write('b.json', ['c.json'])
    write('c.json', ['b.json'])
    await expect(processMerge(dataWith(['b.json']), createFsSourceLoader([root]))).rejects.toThrow(
      'Circular jsonMerge reference: b.json -> c.json -> b.json'
    )
  })

  it('書き方が違っても同じファイルなら、同じファイルとして検出する (sub/b.json と b.json)', async () => {
    write('sub/b.json', ['b.json']) // 'b.json' は、ファイル名だけの探索で sub/b.json になる
    const loader = createFsSourceLoader([root])
    expect(loader.identify!('sub/b.json')).toBe(loader.identify!('b.json'))
    await expect(processMerge(dataWith(['sub/b.json']), loader)).rejects.toThrow('sub/b.json -> b.json')
  })

  it('別のファイルは、同じ名前の一部でも別として扱う', async () => {
    write('b.json')
    write('sub/c.json')
    const loader = createFsSourceLoader([root])
    expect(loader.identify!('b.json')).not.toBe(loader.identify!('c.json'))
  })

  it('同じファイルを別の枝から再利用 (ダイヤモンド) するのは、循環ではない', async () => {
    write('b.json', ['d.json'])
    write('c.json', ['d.json'])
    write('d.json')
    await expect(processMerge(dataWith(['b.json', 'c.json']), createFsSourceLoader([root]))).resolves.toBeDefined()
  })
})
