// packages/GouseiSuika/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

const PROJECT: PackageProject = {
  docsCategory: '2026-Q4',
  title: 'スイカジェネレーター +カボチャ&クジラ',
  description: 'コメントでスイカゲーム風のおみくじを楽しめるジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['スイカジェネレーター', 'カボチャジェネレーター', 'クジラジェネレーター'],
  boothId: '5813323',
  licenseLabel: '利用規約に従う',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withEditor: false,
    withConsole: true,
    jsonFileName: 'GouseiSuika.json',
    extraFiles: [],
  },
  {
    variant: 'Adv',
    withEditor: true,
    withConsole: true,
    jsonFileName: 'GouseiSuika.json',
    extraFiles: [],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
