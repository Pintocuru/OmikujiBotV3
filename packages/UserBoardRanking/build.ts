// packages/UserBoardRanking/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types'

const PROJECT: PackageProject = {
  docsCategory: 'common',
  title: 'リスナー全員ランキング',
  description: 'LiveConsoleで操作したユーザーの得点ランキングを、配信画面に表示するジェネレーター',
  tags: ['UserBoard', 'ランキング', '得点', 'ユーザー'],
  boothId: '9259437',
  licenseLabel: '利用規約に準拠',
}

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withGenerator: true,
    withConsole: false,
    jsonFileName: 'UserBoardRanking.json',
    extraFiles: [
      // サムネイル
      { from: 'packages/UserBoardRanking/UserBoardRanking.gif', to: 'thumb.gif' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
