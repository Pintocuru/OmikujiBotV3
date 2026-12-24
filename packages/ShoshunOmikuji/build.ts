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

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: false,
    jsonFileName: 'ShoshunOmikuji.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/StrawberryChocolate/StrawberryChocolate.gif', to: 'thumb.gif' },
    ],
  },
  {
    variant: 'Adv',
    withEditor: true,
    jsonFileName: 'ShoshunOmikuji.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/StrawberryChocolate/StrawberryChocolate.gif', to: 'thumb.gif' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
