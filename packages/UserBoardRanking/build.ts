// packages/UserBoardRanking/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  docsCategory: 'common',
  title: 'リスナー全員ランキング',
  description: '「リスナー全員名簿行き」の得点を、配信で表示するジェネレーター',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['UserBoard', 'ランキング', '得点', 'ユーザー'],
  boothId: '9259437',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    jsonFileName: 'UserBoardRanking.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/UserBoardRanking/UserBoardRanking.gif', to: 'thumb.gif' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
