// packages/UserScore/build.ts
import { definePackage } from '@tools/viteBuild'
import { PackageProject, PackageVariant } from '@tools/types/ViteBuild'

const PROJECT: PackageProject = {
  docsCategory: 'common',
  title: 'リスナー全員名簿行き',
  // コメントで自動で名簿に登録され、得点・チームを管理する、ユーザー管理セット
  description: '右の「ブラウザで開く」をクリックして起動します→',
  author: 'Pintocuru(せすじピンとしてます)',
  tags: ['リスナー全員名簿行き', 'UserScore', 'ユーザー管理', '得点', 'チーム'],
  boothId: '9259437',
  licenseLabel: '利用規約に準拠',
}

// Console 専用パッケージ (Generator の main.ts と Editor は持たない)
// index.html は console.html への入口になる (withGenerator: false)
// プリセットJSONも持たない (jsonFileName: null)

const VARIANTS: PackageVariant[] = [
  {
    variant: '',
    withGenerator: false,
    withConsole: true,
    jsonFileName: null,
    extraFiles: [
      // サムネイル
      { from: 'packages/UserScore/UserScore.gif', to: 'thumb.gif' },
    ],
  },
]

export default definePackage(import.meta.url, PROJECT, VARIANTS)
