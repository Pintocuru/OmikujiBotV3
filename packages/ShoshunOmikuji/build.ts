// packages/ShoshunOmikuji/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

const PROJECT: PackageProject = {
  title: '初春おみくじ2027',
  description: '巫女さん手製の、真面目なおみくじ。大凶の代わりに「残念賞」が入ってるよ。',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['おみくじ', '初春おみくじ', '占い'],
  boothId: '',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: true,
    jsonFileName: 'ShoshunOmikuji.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/StrawberryChocolate/StrawberryChocolate.gif', to: 'thumb.gif' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
