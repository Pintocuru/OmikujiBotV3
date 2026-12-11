// tools/viteBuild/core/ConfigResolver.test.ts
import fs from 'fs'
import os from 'os'
import path from 'path'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { UnsafeSourcePathError } from '@/common/JsonMerge/sourcePath'
import { resolveJson, resolvePackageBuildConfigs } from './ConfigResolver'

describe('resolvePackageBuildConfigs の Docs URL', () => {
  it('banner と readmeURL が Docs リポジトリの <category>/<series>/ を指す', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'config-resolver-url-'))
    fs.writeFileSync(path.join(dir, 'main.ts'), '')
    try {
      const [config] = resolvePackageBuildConfigs([
        {
          key: 'UserBoardRanking',
          category: 'common',
          dir,
          project: {
            title: 'UserBoard Ranking',
            description: '',
            author: 'test',
            tags: [],
            boothId: '',
            licenseLabel: '',
          },
          variants: [{ variant: '', jsonFileName: null, extraFiles: [] }],
        },
      ])

      expect(config.banner).toBe(
        'https://raw.githubusercontent.com/Pintocuru/OmikujiBotV3-Docs/refs/heads/main/common/UserBoardRanking/UserBoardRanking.webp'
      )
      expect(config.template.readmeURL).toBe(
        'https://raw.githubusercontent.com/Pintocuru/OmikujiBotV3-Docs/refs/heads/main/common/UserBoardRanking/README.ja.md'
      )
    } finally {
      fs.rmSync(dir, { recursive: true, force: true })
    }
  })
})

describe('resolveJson', () => {
  let tmp: string
  let publicPresetRoot: string
  let productPresetRoot: string
  let publicPackageDir: string
  let productPackageDir: string

  const put = (root: string, rel: string) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true })
    fs.writeFileSync(path.join(root, rel), '{}')
  }

  beforeEach(() => {
    tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'config-resolver-'))
    publicPresetRoot = path.join(tmp, 'server/presets')
    productPresetRoot = path.join(tmp, 'products/server/presets')
    publicPackageDir = path.join(tmp, 'packages/common/Sample')
    productPackageDir = path.join(tmp, 'products/packages/common/UserBoardRanking')
    fs.mkdirSync(publicPresetRoot, { recursive: true })
    fs.mkdirSync(productPresetRoot, { recursive: true })
    fs.mkdirSync(publicPackageDir, { recursive: true })
    fs.mkdirSync(productPackageDir, { recursive: true })
  })

  afterEach(() => fs.rmSync(tmp, { recursive: true, force: true }))

  it('1. Product パッケージの JSON が products/server/presets/common/ にある場合、裸のファイル名で見つかり jsonPathRoot が Product 側になる', () => {
    put(productPresetRoot, 'common/UserBoardRanking.json')

    expect(resolveJson('UserBoardRanking.json', productPackageDir, tmp)).toEqual({
      jsonPathRoot: productPresetRoot,
      jsonSearchRoots: [productPresetRoot, publicPresetRoot],
      jsonPath: 'common/UserBoardRanking.json',
    })
  })

  it('2. Product パッケージの JSON が products/server/presets/ 直下にある場合、現行どおり見つかる', () => {
    put(productPresetRoot, 'DirectProduct.json')

    expect(resolveJson('DirectProduct.json', productPackageDir, tmp)).toEqual({
      jsonPathRoot: productPresetRoot,
      jsonSearchRoots: [productPresetRoot, publicPresetRoot],
      jsonPath: 'DirectProduct.json',
    })
  })

  it('3. 同じ裸のファイル名が Product のサブフォルダと本家直下の両方にある場合、Product 側が使われる', () => {
    put(productPresetRoot, 'common/SharedName.json')
    put(publicPresetRoot, 'SharedName.json')

    expect(resolveJson('SharedName.json', productPackageDir, tmp)).toEqual({
      jsonPathRoot: productPresetRoot,
      jsonSearchRoots: [productPresetRoot, publicPresetRoot],
      jsonPath: 'common/SharedName.json',
    })
  })

  it('4. Product パッケージの JSON が本家側にしか無い場合、本家側が使われ jsonSearchRoots が本家だけになる', () => {
    put(publicPresetRoot, 'PublicOnly.json')

    expect(resolveJson('PublicOnly.json', productPackageDir, tmp)).toEqual({
      jsonPathRoot: publicPresetRoot,
      jsonSearchRoots: [publicPresetRoot],
      jsonPath: 'PublicOnly.json',
    })
  })

  it('5. 本体パッケージの JSON が server/presets/ のサブフォルダにある場合、現行どおり見つかる', () => {
    put(publicPresetRoot, 'sub/PublicSub.json')

    expect(resolveJson('PublicSub.json', publicPackageDir, tmp)).toEqual({
      jsonPathRoot: publicPresetRoot,
      jsonSearchRoots: [publicPresetRoot],
      jsonPath: 'sub/PublicSub.json',
    })
  })

  it('6. どちらの置き場にも無い場合、JSON not found for template: <名前> で失敗する', () => {
    expect(() => resolveJson('Missing.json', productPackageDir, tmp)).toThrow(
      'JSON not found for template: Missing.json'
    )
    expect(() => resolveJson('Missing.json', publicPackageDir, tmp)).toThrow(
      'JSON not found for template: Missing.json'
    )
  })

  it('7. 安全でないパス（.. を含む指定や絶対パス）が拒否される', () => {
    expect(() => resolveJson('../secret.json', productPackageDir, tmp)).toThrow(UnsafeSourcePathError)
    expect(() => resolveJson('/etc/passwd', publicPackageDir, tmp)).toThrow(UnsafeSourcePathError)
  })

  it('8. jsonFileName に相対パスを含む指定が現行どおり動く', () => {
    put(productPresetRoot, 'common/UserBoardRanking.json')

    expect(resolveJson('common/UserBoardRanking.json', productPackageDir, tmp)).toEqual({
      jsonPathRoot: productPresetRoot,
      jsonSearchRoots: [productPresetRoot, publicPresetRoot],
      jsonPath: 'common/UserBoardRanking.json',
    })
  })
})
