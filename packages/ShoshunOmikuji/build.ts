// packages/ShoshunOmikuji/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  title: '初春おみくじ',
  description: '文語調の、ちょっと本格的なおみくじ。願事・待人・失物など、伝統の9カテゴリから一言添えます。',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['おみくじ', '初春おみくじ', '初詣'],
  boothId: '9487487',
  docsCategory: 'common',
  licenseLabel: '利用規約に準拠',
}

const ASSET_FILES = [
  // 画像・効果音
  { from: 'packages/ShoshunOmikuji/images/omikuji/', to: 'images/omikuji/' },
  { from: 'packages/ShoshunOmikuji/sounds/omikuji/', to: 'sounds/omikuji/' },
]

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: false,
    jsonFileName: 'ShoshunOmikuji.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/ShoshunOmikuji/thumb.gif', to: 'thumb.gif' },
      ...ASSET_FILES,
    ],
  },
  {
    variant: 'Pro',
    withEditor: true,
    jsonFileName: 'ShoshunOmikuji.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/ShoshunOmikuji/thumb_pro.gif', to: 'thumb.gif' },
      ...ASSET_FILES,
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
