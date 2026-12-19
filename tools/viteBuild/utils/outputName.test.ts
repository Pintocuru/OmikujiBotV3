// tools/viteBuild/utils/outputName.test.ts
import fs from 'fs'
import os from 'os'
import path from 'path'
import { describe, expect, it } from 'vitest'
import type { ResolvedPackageBuildConfig } from '@tools/types/ViteBuild'
import { cleanStaleOutputs } from './CleanOutputs'
import { isOutputOfPackage } from './outputName'

describe('isOutputOfPackage', () => {
  it('同じ id のバージョン違いだけに一致する', () => {
    expect(isOutputOfPackage('Foo', 'Foo_3.0.0-beta18+261220')).toBe(true)
    expect(isOutputOfPackage('Foo', 'Foo_3.0.0-beta17+261201')).toBe(true)
  })

  it('名前が前方一致するだけの別パッケージには一致しない', () => {
    expect(isOutputOfPackage('Foo', 'Foo_Bar_3.0.0+261220')).toBe(false)
    expect(isOutputOfPackage('Foo', 'FooPro_3.0.0+261220')).toBe(false)
  })
})

describe('cleanStaleOutputs', () => {
  it('ビルド対象の古い出力 (フォルダと zip) だけを消し、他のパッケージは残す', () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'clean-outputs-'))
    try {
      const dist = path.join(root, 'dist')
      for (const name of ['Foo_1.0+261201', 'Bar_1.0+261201']) fs.mkdirSync(path.join(dist, name), { recursive: true })
      fs.mkdirSync(path.join(dist, 'distZipped'))
      for (const name of ['Foo_1.0+261201.zip', 'Bar_1.0+261201.zip']) {
        fs.writeFileSync(path.join(dist, 'distZipped', name), '')
      }

      cleanStaleOutputs(root, [{ key: 'Foo' } as ResolvedPackageBuildConfig])

      expect(fs.readdirSync(dist).sort()).toEqual(['Bar_1.0+261201', 'distZipped'])
      expect(fs.readdirSync(path.join(dist, 'distZipped'))).toEqual(['Bar_1.0+261201.zip'])
    } finally {
      fs.rmSync(root, { recursive: true, force: true })
    }
  })
})
